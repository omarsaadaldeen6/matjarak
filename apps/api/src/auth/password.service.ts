import { Injectable } from "@nestjs/common";
import { Algorithm, hash, verify } from "@node-rs/argon2";

const HASH_OPTIONS = {
  algorithm: Algorithm.Argon2id,
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
  outputLen: 32,
};

@Injectable()
export class PasswordService {
  private dummyHash: Promise<string> | null = null;

  async hashPassword(password: string): Promise<string> {
    return hash(password, HASH_OPTIONS);
  }

  async verifyPassword(passwordHash: string, password: string): Promise<boolean> {
    try {
      return await verify(passwordHash, password, HASH_OPTIONS);
    } catch {
      return false;
    }
  }

  /**
   * Equalises timing when the account does not exist.
   */
  async verifyDummy(password: string): Promise<void> {
    if (!this.dummyHash) {
      this.dummyHash = hash("matjarak-dummy-password-9391", HASH_OPTIONS);
    }
    await this.verifyPassword(await this.dummyHash, password);
  }
}