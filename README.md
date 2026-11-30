# UniPrice

Consulta e simulador de mensalidades da Universidade de Marília (UNIMAR). O projeto permanece estático, feito com HTML, CSS e JavaScript, e pode ser publicado diretamente na Vercel sem etapa de build ou dependências adicionais.

## Estrutura

- `index.html`: conteúdo e estrutura da página.
- `style.css`: identidade visual, temas claro/escuro e comportamento responsivo.
- `script.js`: pesquisa, filtros, seleção, simulador, comparação, navegação e formulário de contato.
- `courses.js`: fonte central de cursos e valores em centavos inteiros.
- `images/`: imagens existentes dos cursos e do hero.

## Atualização dos valores

Confira a tabela vigente em [oficial.unimar.br/investimento](https://oficial.unimar.br/investimento/) e o catálogo em [oficial.unimar.br/cursos](https://oficial.unimar.br/cursos/). Atualize `referenceYear`, `updatedAt` e `courses` em `courses.js`. O campo `price` é em centavos (por exemplo, `105407` corresponde a R$ 1.054,07); use `null` quando a universidade não publicar o valor. Não reaproveite mensalidade de outro curso. A modalidade só deve ser preenchida quando confirmada no catálogo oficial.

## Contato

O formulário abre o aplicativo de e-mail padrão com a mensagem endereçada a `falecom@unimar.br`. O envio depende da configuração de e-mail do dispositivo do usuário.
