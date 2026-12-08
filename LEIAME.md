# Meu cantinho — como colocar no ar

App pessoal instalável (PWA): funciona offline, tem login e sincroniza entre aparelhos pelo Supabase.
Tudo grátis: Supabase (plano Free) + GitHub Pages ou Vercel.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | o app |
| `config.js` | **onde você cola a URL e a chave do Supabase** |
| `supabase.sql` | cria a tabela, as regras de segurança e o bucket de fotos |
| `sw.js` | service worker (offline + atualização) |
| `manifest.webmanifest`, `icons/` | instalação no celular, ícone com o boneco |
| `vendor/supabase.js` | biblioteca do Supabase (local, pra abrir offline) |

## 1. Supabase (uns 5 minutos)

1. Crie uma conta em https://supabase.com e um projeto novo (região: São Paulo). Guarde a senha do banco.
2. **SQL Editor → New query**: cole todo o `supabase.sql` e clique **Run**. Deve aparecer "Success".
3. **Project Settings → API** (ou **Data API / API Keys**): copie a **Project URL** e a chave **anon** (ou **publishable**).
   Cole as duas no `config.js`. Essa chave pode ficar pública; quem protege seus dados são as regras (RLS) do SQL.
   **Nunca** use a chave `service_role` / `secret`.
4. **Authentication → Sign In / Providers → Email**: deixe ligado.
   - Se quiser entrar sem precisar confirmar o e-mail, desligue **Confirm email**.
     Se deixar ligado, o link de confirmação precisa abrir no endereço do seu site (passo 5).
5. Depois de publicar (passo 2 abaixo), volte em **Authentication → URL Configuration** e coloque
   o endereço do site em **Site URL** e em **Redirect URLs** (ex.: `https://seunome.github.io/meucantinho/`).
   Sem isso, os links de "confirmar e-mail" e "esqueci a senha" abrem o endereço errado.

> O e-mail padrão do Supabase manda poucas mensagens por hora. Pra uso pessoal basta.
> Projetos Free pausam depois de 7 dias sem uso; é só entrar no painel e clicar em "Restore".

## 2a. Publicar no GitHub Pages

1. Crie uma conta em https://github.com e um repositório novo, por exemplo `meucantinho` (pode ser público; os dados ficam no Supabase, não no código).
2. Envie os arquivos. Esta pasta já é um repositório git com os arquivos adicionados:
   ```
   git config user.name "Seu Nome"
   git config user.email "seu-email-ou-o-noreply-do-github"
   git commit -m "Meu cantinho"
   git remote add origin https://github.com/SEU_USUARIO/meucantinho.git
   git branch -M main
   git push -u origin main
   ```
   (Ou, sem terminal: na página do repositório, **Add file → Upload files** e arraste o conteúdo da pasta.)
3. No repositório: **Settings → Pages → Source: Deploy from a branch → main / (root) → Save**.
4. Em 1–2 minutos o site fica em `https://SEU_USUARIO.github.io/meucantinho/`.

## 2b. Ou publicar na Vercel

1. Crie conta em https://vercel.com (dá pra entrar com o GitHub).
2. **Add New → Project → Import** o repositório do GitHub. Framework: **Other**. Sem build. **Deploy**.
3. Fica em `https://meucantinho-xxxx.vercel.app`. Cada `git push` publica de novo sozinho.

## 3. Instalar no celular

- **Android (Chrome):** abra o site → menu ⋮ → **Instalar app** (ou "Adicionar à tela inicial").
- **iPhone (Safari):** abra o site → botão Compartilhar → **Adicionar à Tela de Início**.

Entre com o mesmo e-mail e senha no celular e no computador: o que mudar num aparece no outro.

## Como funciona offline

- O app inteiro fica guardado no aparelho; abre sem internet.
- O que você salva sem internet entra numa fila e sobe sozinho quando a conexão volta.
- Se o mesmo item for mudado em dois aparelhos, vale a última versão que chegou ao servidor.
- Fotos do moodboard vão para o Storage do Supabase (pasta privada) e ficam em cache no aparelho.
  Sem internet, a foto é guardada menor, direto nos dados.

## Publicar uma versão nova

Mude o que quiser, **troque `cantinho-v1` por `cantinho-v2` no `sw.js`** e faça o push.
Os aparelhos pegam a versão nova na próxima vez que abrirem o app com internet.

## Backup

Na aba **Eu → Conta e sincronização** há **Baixar backup** (arquivo .json) e **Importar backup**.
