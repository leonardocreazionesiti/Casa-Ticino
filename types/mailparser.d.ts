declare module "mailparser" {
  export type EmailAnalizzata = {
    text?: string;
    html?: string | false;
  };

  export function simpleParser(source: Buffer | string): Promise<EmailAnalizzata>;
}
