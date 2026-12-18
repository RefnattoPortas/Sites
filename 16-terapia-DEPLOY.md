# 16 · Terapia — deploy, painel e Supabase

Esta é a versão escolhida pela cliente. O site é estático (HTML/CSS/JS) e o painel administrativo usa **Supabase** para banco, login e segurança. Não há PHP no fluxo: na Vercel, PHP exigiria runtime comunitário/Docker e aumentaria a superfície de manutenção. Com Supabase, o formulário grava no banco e abre o WhatsApp; o painel funciona no mesmo domínio.

## O que está pronto

- Formulário **Agendar conversa** grava em `contact_requests` e depois abre o WhatsApp `19 997671134` com a mensagem preenchida. Sem Supabase configurado, ele ainda abre o WhatsApp (modo de contingência).
- Seção **“Recados de quem já passou por aqui”** lê somente depoimentos aprovados da view `public_testimonials`.
- Botão discreto **“Deixar um recado +”** abre o modal de envio. O recado entra como `pending` e só aparece no site depois de aprovado no painel.
- Painel em **`/painel/`** (não indexado, `noindex, nofollow, noarchive`): login por e-mail/senha, lista de contatos, mudança de status, exclusão, lista de depoimentos, aprovar/rejeitar e download em CSV de contatos e depoimentos.
- Horário atualizado na página: **Segunda a sexta, 5h às 20h**.
- `vercel.json` com CSP, headers de segurança, URLs com barra final (`/painel/`) e `X-Robots-Tag` no painel.

## 1. Criar o projeto no Supabase

1. Crie um projeto em https://supabase.com.
2. Abra **SQL Editor** e rode o arquivo `supabase/16-terapia.sql` (fora da pasta pública do site).
3. Em **Authentication > Users**, crie a usuária da Caroline com um e-mail real e uma senha forte (mínimo 12 caracteres, gerenciador de senhas).
4. Copie o UUID dessa usuária e rode no SQL Editor:

```sql
insert into public.admin_users (user_id, email)
select id, email from auth.users
where email = 'EMAIL_DA_CAROLINE'
on conflict (user_id) do nothing;
```

5. Em **Authentication > Providers**, deixe apenas **Email** habilitado e **desative “Allow new users to sign up”**. O único usuário deve ser o criado manualmente. Se possível, ative **MFA/TOTP** para essa conta.
6. Em **Project Settings > API**, copie **Project URL** e a chave **anon public**. Nunca use a chave `service_role` no site.

## 2. Configurar o site

Edite `16-terapia/config.js`:

```js
window.TERAPIA_CONFIG = {
  supabaseUrl: "https://SEU-PROJETO.supabase.co",
  supabaseAnonKey: "SUA_CHAVE_ANON_PUBLICA",
  whatsapp: "5519997671134"
};
```

A chave `anon` é pública por design; quem protege os dados é RLS + o allowlist `admin_users`. A chave `service_role` ignora RLS e **nunca** pode ir para o repositório ou para o navegador.

## 3. Testar localmente

Com a pasta `16-terapia` servida (ex.: `python -m http.server 8123` em `Templates`):

- Público: `http://127.0.0.1:8123/16-terapia/`
- Painel: `http://127.0.0.1:8123/16-terapia/painel/`

Checklist rápido:
1. Enviar o formulário de contato e conferir se abriu o WhatsApp e se o registro apareceu no painel.
2. Enviar um recado pelo botão “Deixar um recado” e conferir se ele entrou como “Aguardando”.
3. Aprovar o recado no painel e recarregar a página pública: ele deve aparecer no carrossel.
4. Baixar os dois CSVs.

## 4. Publicar na Vercel

Opção A — painel da Vercel:
1. Importe o repositório `RefnattoPortas/Sites`.
2. Em **Root Directory**, escolha `Templates/16-terapia`.
3. Framework: **Other**. Build command e output: vazios (ou output `.`).
4. Deploy. O `vercel.json` dentro da pasta já aplica URLs limpas, CSP e headers.

Opção B — CLI, dentro de `Templates/16-terapia`:

```bash
npx vercel --prod
```

O painel ficará em `https://SEU-DOMINIO/painel/`. Não há link para ele no site, mas ele não depende de obscuridade: a segurança real é o login Supabase + RLS.

O `trailingSlash: true` do `vercel.json` é importante: o painel usa caminhos relativos (`painel.css`, `../config.js`). Acesse sempre com a barra final (`/painel/`); a Vercel redireciona `/painel` para `/painel/`.

## 5. Domínio próprio

1. Compre o domínio `.com.br` no Registro.br.
2. Na Vercel, em **Settings > Domains**, adicione o domínio apex (`seudominio.com.br`) e `www`.
3. Se usar os nameservers da Vercel, aponte o domínio no Registro.br para eles; ou use os registros A/CNAME que a Vercel mostrar.
4. Aguarde a emissão do SSL e escolha o redirecionamento entre apex e `www`.
5. O domínio não cria caixa de e-mail. Para `contato@carolinebelo.com.br`, configure um provedor de e-mail (Google Workspace, Zoho, etc.) e os registros MX.

## 6. Segurança e LGPD

- RLS ativa em `contact_requests`, `testimonial_submissions` e `admin_users`.
- `anon` só pode inserir contato/recado; não lista contatos, não lê recados pendentes e não altera nada.
- `public_testimonials` expõe apenas nome preservado, idade, serviço, mensagem e data de aprovação — nunca e-mail/WhatsApp de contato.
- O painel só mostra dados para usuários presentes em `admin_users`.
- Senha forte + MFA na conta da Caroline; signups desabilitados.
- Evite colocar dados sensíveis de saúde nos campos de mensagem; o formulário é para contato inicial, não para prontuário.
- Faça backup periódico pelo Supabase (Database > Backups) e exporte os CSVs quando precisar.
- O painel e o site podem ser configurados também no GitHub Pages; os headers do `vercel.json` só valem na Vercel. O `meta robots` do painel vale em qualquer hospedagem.

## 7. Como a Caroline usa o painel

1. Acesse `https://SEU-DOMINIO/painel/`.
2. Entre com o e-mail e senha cadastrados.
3. **Contatos**: vê os pedidos de agendamento, abre o WhatsApp, marca como lido/arquivado, exclui e baixa CSV.
4. **Depoimentos**: vê os recados pendentes, aprova ou rejeita, e baixa CSV. Só os aprovados aparecem no site.
5. **Sair** encerra a sessão naquele navegador.

## 8. Manter o Supabase Free ativo (sem custo)

O plano Free do Supabase pode pausar o projeto após **7 dias de pouca atividade**; se o projeto pausar, os dados ficam preservados. Para um site que pode ficar dias sem visitas, o repositório inclui o workflow `.github/workflows/keep-supabase.yml`, que faz uma consulta leve à view pública a cada 12 horas e, se o projeto estiver pausado, tenta restaurá-lo automaticamente pela Management API do Supabase.

1. No GitHub, abra **Settings > Secrets and variables > Actions**.
2. Crie os secrets obrigatórios `SUPABASE_URL` (ex.: `https://SEU-PROJETO.supabase.co`) e `SUPABASE_ANON_KEY` (a mesma chave pública do `config.js`).
3. Para ativar a **restauração automática**, crie também o secret `SUPABASE_ACCESS_TOKEN` com um Personal Access Token do Supabase. Use um token fine-grained (recomendado) limitado a este projeto, com as permissões `project_admin_read` e `project_admin_write`, e defina uma validade que você consiga renovar. Opcionalmente, defina `SUPABASE_PROJECT_REF` (se vazio, o workflow extrai o ref de `SUPABASE_URL`).
4. O workflow roda sozinho a cada 12 horas; também pode ser executado manualmente em **Actions > Manter Supabase ativo > Run workflow**. Enquanto `SUPABASE_URL`/`SUPABASE_ANON_KEY` não existirem, ele apenas ignora a execução sem falhar.

Sem o `SUPABASE_ACCESS_TOKEN`, o workflow apenas faz o ping; se o projeto pausar, ele falha avisando para restaurar no Dashboard. Com o token, ele consulta `GET /v1/projects/{ref}`, chama `POST /v1/projects/{ref}/restore` quando o status é `INACTIVE` e aguarda até `ACTIVE_HEALTHY`. O token é usado somente no GitHub Actions: **nunca** coloque esse token no `config.js` ou no site.

Observações: o GitHub pode desativar workflows agendados após 60 dias sem atividade no repositório; nesse caso, reative na aba **Actions** ou use um serviço gratuito de cron (ex.: cron-job.org) chamando o mesmo endpoint com os headers `apikey` e `Authorization`. Se o projeto pausar mesmo assim, basta clicar em **Resume project** no Dashboard do Supabase. Para eliminar de vez a dependência de ping sem pagar mensalidade, seria necessário migrar o backend para outra plataforma (ex.: Cloudflare D1/Worker), o que exige reescrever a integração e o login do painel.

## 9. O que ainda depende de você

- Criar o projeto Supabase e rodar o SQL.
- Preencher `config.js` com URL + anon key.
- Criar a usuária admin e inserir em `admin_users`.
- Publicar na Vercel e comprar/apontar o domínio.
- Trocar os textos/valores provisórios de contato se o domínio ou o e-mail mudarem.
