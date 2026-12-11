import { useQuery } from "@tanstack/react-query";
import { settingsQuery } from "@/lib/queries";
import { whatsappLink } from "@/lib/catalog";

export function WhatsAppButton() {
  const { data: settings } = useQuery(settingsQuery);
  if (!settings?.whatsapp_number) return null;
  return (
    <a
      href={whatsappLink(settings.whatsapp_number, "Bonjour NUITÉ, j'ai une question.")}
      target="_blank"
      rel="noreferrer"
      aria-label="Nous contacter sur WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex size-14 items-center justify-center rounded-full bg-whatsapp text-primary-foreground shadow-lg transition-transform hover:scale-105"
    >
      <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden="true">
        <path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5.1 5.2-1.4A9.9 9.9 0 1 0 12.04 2Zm0 1.8a8.1 8.1 0 1 1-4.2 15.1l-.3-.2-3 .8.8-3-.2-.3A8.1 8.1 0 0 1 12.04 3.8Zm-3.3 3.9c-.2 0-.5 0-.7.3-.3.3-1 1-1 2.300s1 2.700 1.200 2.900c.100.200 2 3.200 5 4.300 2.500 1 3 .800 3.500.700.500 0 1.700-.700 2-1.400.200-.700.200-1.200.200-1.400-.100-.100-.300-.200-.600-.300l-2-.900c-.300-.100-.500-.200-.700.100l-.900 1.200c-.200.200-.300.200-.600.100-.300-.200-1.200-.500-2.300-1.400-.900-.800-1.400-1.700-1.600-2-.200-.300 0-.500.100-.600l.500-.500.300-.500v-.500l-.900-2.200c-.200-.500-.400-.500-.600-.500Z" />
      </svg>
    </a>
  );
}
