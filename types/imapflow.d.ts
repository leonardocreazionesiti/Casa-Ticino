declare module "imapflow" {
  export type ImapFlowOpzioni = {
    host: string;
    port: number;
    secure: boolean;
    auth: { user: string; pass: string };
    logger?: false | Record<string, unknown>;
  };

  export type MessaggioImap = {
    source: Buffer;
    envelope?: { from?: { address?: string }[] };
  };

  export type MailboxLock = { release: () => void };

  export class ImapFlow {
    constructor(opzioni: ImapFlowOpzioni);
    connect(): Promise<void>;
    logout(): Promise<void>;
    getMailboxLock(nome: string): Promise<MailboxLock>;
    fetch(
      intervallo: { since: Date } | string,
      opzioni: { source?: boolean; envelope?: boolean }
    ): AsyncIterable<MessaggioImap>;
  }
}
