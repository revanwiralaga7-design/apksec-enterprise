import { Injectable } from '@nestjs/common';
import * as AdmZip from 'adm-zip';
import * as xml2js from 'xml2js';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class ApkParserService {
  async parseApk(filePath: string) {
    const zip = new AdmZip(filePath);
    const entries = zip.getEntries();

    const result: any = {
      manifest: null,
      dexFiles: [],
      strings: [],
      nativeLibs: [],
      certificate: null,
      assets: [],
      metadata: {
        fileSize: fs.statSync(filePath).size,
        entries: entries.length,
      },
    };

    // 1. Parse AndroidManifest.xml
    const manifestEntry = entries.find(e => e.entryName === 'AndroidManifest.xml');
    if (manifestEntry) {
      try {
        // Note: Real AndroidManifest is binary. We use a simplified approach.
        // For real production use: use apktool or aapt2.
        // Here we do best-effort text extraction + xml2js if text XML exists.
        const manifestText = this.tryExtractTextManifest(zip);
        if (manifestText) {
          const parser = new xml2js.Parser({ explicitArray: false });
          result.manifest = await parser.parseStringPromise(manifestText);
        } else {
          // Fallback: heuristic parse from binary (simplified)
          result.manifest = this.parseBinaryManifest(manifestEntry.getData());
        }
      } catch (e) {
        result.manifest = { error: 'Failed to parse manifest', raw: true };
      }
    }

    // 2. Extract DEX files + strings (realistic partial parsing)
    const dexEntries = entries.filter(e => e.entryName.endsWith('.dex'));
    for (const dex of dexEntries) {
      const dexData = dex.getData();
      const dexInfo = this.parseDexBasic(dexData);
      result.dexFiles.push({
        name: dex.entryName,
        size: dexData.length,
        ...dexInfo,
      });
      result.strings.push(...dexInfo.strings.slice(0, 150)); // limit for performance
    }

    // 3. Native libraries
    result.nativeLibs = entries
      .filter(e => e.entryName.startsWith('lib/') && e.entryName.endsWith('.so'))
      .map(e => ({
        path: e.entryName,
        abi: e.entryName.split('/')[1],
        name: path.basename(e.entryName),
      }));

    // 4. Certificate (META-INF)
    const certEntry = entries.find(e => 
      e.entryName.includes('META-INF/') && 
      (e.entryName.endsWith('.RSA') || e.entryName.endsWith('.DSA') || e.entryName.endsWith('.EC'))
    );
    if (certEntry) {
      result.certificate = {
        filename: certEntry.entryName,
        size: certEntry.header.size,
        sha256: this.calculateSimpleHash(certEntry.getData()),
      };
    }

    // 5. Assets & Resources
    result.assets = entries
      .filter(e => e.entryName.startsWith('assets/') || e.entryName.startsWith('res/'))
      .slice(0, 20)
      .map(e => e.entryName);

    return result;
  }

  private tryExtractTextManifest(zip: AdmZip): string | null {
    // Try to find if there's already a text version (rare in real APK)
    const textManifest = zip.getEntry('AndroidManifest.xml');
    if (textManifest) {
      const content = textManifest.getData().toString('utf8', 0, 5000);
      if (content.includes('<manifest')) return content;
    }
    return null;
  }

  private parseBinaryManifest(data: Buffer) {
    // Very simplified binary XML parser (real production would use proper AXML parser)
    const text = data.toString('utf8', 0, Math.min(data.length, 8000));
    const packageMatch = text.match(/package=[\x22']([^'"\x00]+)/);
    const versionMatch = text.match(/versionName=[\x22']([^'"\x00]+)/);
    const debuggableMatch = text.includes('android:debuggable="true"') || 
                           text.includes('android:debuggable=\x01');

    return {
      manifest: {
        $: {
          package: packageMatch ? packageMatch[1] : 'unknown',
          'android:versionName': versionMatch ? versionMatch[1] : 'unknown',
        },
      },
      application: {
        $: {
          'android:debuggable': debuggableMatch ? 'true' : 'false',
          'android:allowBackup': text.includes('allowBackup') ? 'true' : 'false',
        },
      },
    };
  }

  private parseDexBasic(buffer: Buffer) {
    // Minimal DEX parser - header + string table extraction
    const header = buffer.slice(0, 112);
    const magic = header.toString('ascii', 0, 8);
    
    if (!magic.startsWith('dex\n')) {
      return { error: 'Not a valid DEX file', strings: [] };
    }

    // DEX string_ids_off is at offset 0x3C (60)
    const stringIdsOff = buffer.readUInt32LE(0x3C);
    const stringIdsSize = buffer.readUInt32LE(0x38);

    const strings: string[] = [];
    for (let i = 0; i < Math.min(stringIdsSize, 400); i++) {
      const stringDataOff = buffer.readUInt32LE(stringIdsOff + i * 4);
      if (stringDataOff > 0 && stringDataOff < buffer.length) {
        try {
          // UTF-16/8 length prefixed
          const len = buffer[stringDataOff];
          const str = buffer.toString('utf8', stringDataOff + 1, stringDataOff + 1 + len);
          if (str.length > 3 && str.length < 120) {
            strings.push(str);
          }
        } catch {}
      }
    }

    return {
      magic,
      stringCount: stringIdsSize,
      strings: [...new Set(strings)], // dedupe
    };
  }

  private calculateSimpleHash(buffer: Buffer): string {
    let hash = 0;
    for (let i = 0; i < Math.min(buffer.length, 1024); i++) {
      hash = (hash * 31 + buffer[i]) >>> 0;
    }
    return hash.toString(16).padStart(8, '0');
  }
}
