declare module "openclaw" {
  export class Skill {}
  export class Context {
    say(message: string): Promise<void>;
    config: {
      get(key: string): Promise<any>;
      set(key: string, value: any): Promise<void>;
    };
    vision: {
      analyze(imageUrl: string, prompt: string): Promise<{ text: string }>;
    };
    prompt(message: string): Promise<string>;
  }
  export function command(name: string): MethodDecorator;
}
