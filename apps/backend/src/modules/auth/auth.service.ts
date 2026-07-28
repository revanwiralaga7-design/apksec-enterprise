import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  private users = [
    { id: 'user_001', email: 'security@company.com', name: 'Sarah Chen', password: '$2b$10$examplehash', role: 'SECURITY_ANALYST' },
    { id: 'user_002', email: 'dev@company.com', name: 'Alex Rivera', password: '$2b$10$examplehash', role: 'DEVELOPER' },
  ];

  constructor(private jwtService: JwtService) {}

  async login(email: string, password: string) {
    const user = this.users.find(u => u.email === email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = this.jwtService.sign(payload, { expiresIn: '15m' });
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

    return { accessToken, refreshToken, user };
  }

  async register(data: { email: string; name: string; password: string }) {
    // In real implementation: hash password and persist
    const hashed = await bcrypt.hash(data.password, 10);
    const newUser = { id: 'user_' + Date.now(), ...data, password: hashed, role: 'DEVELOPER' as any };
    return { message: 'User registered', user: newUser };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken);
      const accessToken = this.jwtService.sign({ sub: payload.sub, email: payload.email, role: payload.role });
      return { accessToken };
    } catch {
      throw new UnauthorizedException();
    }
  }
}
