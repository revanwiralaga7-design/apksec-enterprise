import { Injectable } from '@nestjs/common';
import { exec } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';

const execAsync = promisify(exec);

@Injectable()
export class ApktoolService {
  private readonly APKTOOL_PATH = process.env.APKTOOL_PATH || 'apktool';
  private readonly USE_APKTOOL = process.env.USE_APKTOOL === 'true';

  /**
   * Decompile APK using apktool (if available) for high-accuracy parsing
   */
  async decompileApk(apkPath: string, outputDir: string): Promise<boolean> {
    if (!this.USE_APKTOOL) {
      console.log('[Apktool] USE_APKTOOL=false → using built-in parser');
      return false;
    }

    try {
      // Check if apktool is installed
      await execAsync(`${this.APKTOOL_PATH} --version`);

      const cmd = `${this.APKTOOL_PATH} d "${apkPath}" -o "${outputDir}" -f --no-src`;
      console.log(`[Apktool] Running: ${cmd}`);

      const { stderr } = await execAsync(cmd, { timeout: 120000 });

      if (stderr && !stderr.includes('I:')) {
        console.warn('[Apktool] Warning:', stderr);
      }

      return fs.existsSync(path.join(outputDir, 'AndroidManifest.xml'));
    } catch (error) {
      console.warn('[Apktool] apktool not available or failed. Using fallback parser.', error.message);
      return false;
    }
  }

  async parseDecompiledManifest(decompiledDir: string): Promise<any> {
    const manifestPath = path.join(decompiledDir, 'AndroidManifest.xml');
    if (!fs.existsSync(manifestPath)) return null;

    const content = fs.readFileSync(manifestPath, 'utf8');
    // Simple regex-based parsing for key attributes (production would use proper XML parser)
    return {
      manifest: {
        $: {
          package: content.match(/package="([^"]+)"/)?.[1] || 'unknown',
          'android:versionName': content.match(/android:versionName="([^"]+)"/)?.[1],
        },
      },
      application: {
        $: {
          'android:debuggable': content.includes('android:debuggable="true"') ? 'true' : 'false',
          'android:allowBackup': content.includes('android:allowBackup="false"') ? 'false' : 'true',
        },
      },
    };
  }

  async extractStringsFromSmali(decompiledDir: string): Promise<string[]> {
    const smaliDir = path.join(decompiledDir, 'smali');
    if (!fs.existsSync(smaliDir)) return [];

    const strings: string[] = [];
    const walk = (dir: string) => {
      const files = fs.readdirSync(dir);
      for (const file of files) {
        const full = path.join(dir, file);
        if (fs.statSync(full).isDirectory()) {
          walk(full);
        } else if (file.endsWith('.smali')) {
          const content = fs.readFileSync(full, 'utf8');
          const matches = content.match(/"([^"]{5,120})"/g) || [];
          matches.forEach(m => {
            const clean = m.replace(/^"|"$/g, '');
            if (clean.length > 5 && !clean.includes('\\u')) strings.push(clean);
          });
        }
      }
    };

    walk(smaliDir);
    return [...new Set(strings)].slice(0, 500);
  }
}
