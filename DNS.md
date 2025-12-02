# DNS & Deploy — Redinplan

Instruções básicas para apontar seu domínio para o Vercel (deploy Next.js):

1. No Vercel
   - Crie um projeto e conecte ao repositório no GitHub.
   - Vá em Settings > Domains > Add, e adicione seu domínio (ex: example.com, www.example.com).
   - O Vercel mostrará os registros DNS recomendados (A records e/ou CNAME).

2. Configurar DNS no seu provedor (ex: Cloudflare, Registro.br, GoDaddy)
   - Para domínio raiz (example.com): adicione os A records fornecidos pelo Vercel (normalmente 76.76.21.21).
   - Para subdomínio (www): adicione um CNAME apontando para `cname.vercel-dns.com` (ou para o host especificado pelo painel do Vercel).
   - Se você usa Cloudflare, coloque o proxy (nuvem) **desligado** (DNS only) para os registros apontando ao Vercel.

3. Verificação
   - Após alterar DNS, volte ao painel do Vercel e clique em Verify. O tempo de propagação pode variar (algumas horas).

4. SSL / HTTPS
   - O Vercel automaticamente fornece certificado SSL (Let's Encrypt) quando o domínio está verificado.

5. Recomendações
   - Use `www` com CNAME + A record no root, ou redirecione root para www no Vercel.
   - Se quiser apontar diretamente por A record, use o IP indicado no painel do Vercel (ex: 76.76.21.21).
   - Consulte o painel do Vercel para registros específicos caso eles mudem.

Arquivo útil: `CNAME` — se seu provedor exigir um arquivo CNAME (GitHub Pages), crie um com `www.example.com`.

Se quiser, me diga o domínio que você irá usar e eu monto os registros exatos conforme o passo-a-passo do Vercel.
