import type { CompanionConnectionPorts } from '@codegena/pwa/companion-connection';
import { companionConnectionRequestSchema } from '@codegena/pwa/companion-connection';

export function readCompanionConnectionRequest(
  data: unknown,
  ports: readonly MessagePort[],
): CompanionConnectionPorts | undefined {
  const request = companionConnectionRequestSchema.safeParse(data);
  const [replyPort, companionPort] = ports;

  if (!replyPort || !companionPort || !request.success) {
    return undefined;
  }

  return { companionPort, replyPort };
}
