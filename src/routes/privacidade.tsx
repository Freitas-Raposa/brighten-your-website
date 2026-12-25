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
          O Radar da Pesca reúne notícias da pesca publicadas por órgãos oficiais e pela imprensa.
          Para ler o site você não precisa de cadastro, e nunca pedimos CPF nem documento.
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
          <h2 className="text-xl font-bold">Avisos e pedidos de anúncio</h2>
          <p>
            Só guardamos seus dados quando você mesmo preenche um formulário. Em “Receber avisos”
            ficam o nome (se você informar), a cidade, o contato e a data da sua autorização, usados
            apenas para mandar os avisos. Em “Anuncie aqui” ficam a empresa, o nome, o contato e a
            mensagem, usados apenas para responder ao pedido.
          </p>
          <p>
            Você pode cancelar os avisos quando quiser, e o nome e o contato são apagados na hora.
            Também pode pedir para ver, corrigir ou apagar seus dados pelo WhatsApp abaixo.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold">Arquivo de notícias</h2>
          <p>
            Guardamos só o título, a fonte, as datas e o link de cada notícia, nunca a matéria
            inteira nem a foto. Notícia comum fica por 6 meses. Publicação de órgão oficial fica sem
            prazo, para consulta. Se uma notícia tiver erro ou citar você de forma indevida, peça a
            correção ou a retirada pelo WhatsApp abaixo.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold">O que não fazemos</h2>
          <p>
            Não vendemos seus dados. Fora a medição de visitas feita pelo Google, explicada acima,
            não repassamos dados de visitantes para ninguém.
          </p>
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
