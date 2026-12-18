import { createFileRoute } from "@tanstack/react-router";
import { metaPagina, PaginaSimples } from "@/components/PaginaSimples";
import { WHATSAPP_DISPLAY, WHATSAPP_URL } from "@/components/AquaCadastroPromo";
import { HERO_IMAGE_URL, SITE_NAME, SITE_URL } from "@/lib/site";

// Tarefa 22 — aviso da medição de visitas (Google Analytics).
const URL = `${SITE_URL}/privacidade`;
const TITULO = `Política de Privacidade — ${SITE_NAME}`;
const DESC =
  "Como o Radar da Pesca mede as visitas do site e o que fazemos (e não fazemos) com essas informações.";

export const Route = createFileRoute("/privacidade")({
  head: () => metaPagina(TITULO, DESC, URL, HERO_IMAGE_URL),
  component: PrivacidadePage,
});

function PrivacidadePage() {
  return (
    <PaginaSimples titulo={TITULO} url={URL} compartilhar={false}>
      <article className="space-y-6 text-base leading-relaxed text-foreground">
        <h1 className="font-display text-3xl font-bold">Política de Privacidade</h1>

        <p>
          O Radar da Pesca reúne notícias oficiais sobre a pesca artesanal. Não pedimos cadastro,
          nome, CPF nem qualquer documento para você usar o site.
        </p>

        <section className="space-y-3">
          <h2 className="text-xl font-bold">Medição de visitas</h2>
          <p>
            Usamos o Google Analytics para saber quantas pessoas visitam o site, de quais cidades e
            estados elas vêm e quais páginas são mais lidas. Com isso descobrimos o que é mais útil
            para o pescador. Essas informações chegam para nós somadas, sem mostrar quem é cada
            pessoa.
          </p>
          <p>
            O Google pode guardar no seu navegador pequenos arquivos chamados cookies. Se preferir,
            você pode apagá-los ou bloqueá-los nas configurações do navegador, e o site continua
            funcionando normalmente.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold">O que não fazemos</h2>
          <p>Não vendemos e não repassamos dados de visitantes para ninguém.</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold">Dúvidas</h2>
          <p>
            Fale com a gente pelo WhatsApp:{" "}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary hover:underline"
            >
              {WHATSAPP_DISPLAY}
            </a>
          </p>
        </section>

        <p className="text-sm text-muted-foreground">Atualizado em dezembro de 2026.</p>
      </article>
    </PaginaSimples>
  );
}
