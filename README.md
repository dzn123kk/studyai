# StudyAI

Espaço de estudos em um único arquivo HTML: planejamento, Pomodoro, mentor com IA, flashcards, quiz, ENEM, redação e anotações.

Abra `index.html` no navegador. Os dados ficam salvos no armazenamento local do navegador.

## Novidades da versão 4.1

- Os quizzes locais têm cinco alternativas. Os temas antigos com três continuam funcionando. No modo prova, volte e altere suas escolhas antes da entrega. O treino mantém a correção imediata.
- Os simulados do ENEM têm cronômetro de tempo decorrido, sinalização para revisão, filtros por área e resultado e exportação em CSV. O relógio inclui o tempo fora da tela da prova. O simulado interativo em andamento pode ser retomado ao recarregar a mesma aba.
- A precisão considera apenas respostas válidas marcadas. O aproveitamento inclui também as questões em branco. Questões anuladas ficam fora das duas métricas. As sugestões de estudo são orientativas e não calculam a TRI.
- A redação permite cancelar a avaliação, recuperar rascunhos e acompanhar as competências ao longo do tempo. Trechos citados são conferidos no texto enviado. Se faltarem notas válidas, a devolutiva fica sem total. É possível tentar salvar novamente sem pedir outra avaliação.
- O mentor oferece planos de estudo e prática com pistas usando a biblioteca local. Também recupera perguntas em caso de falha, avisa quando a resposta fica incompleta e reaproveita as referências disponíveis.
- A importação de PDF avisa antes de aproveitar somente parte do conteúdo. A leitura abrange até 20 páginas e o editor comporta 12 mil caracteres.

## Verificação local

Execute na raiz do projeto com Node.js 20 ou mais recente, sem instalar dependências.

```sh
node --check sw.js
node tests/regression.cjs
node tests/study-flow.cjs
```

A segunda suíte carrega o script completo da página com uma simulação do navegador. Usa dados de teste para a API de questões, as respostas de IA, a extração de imagem e as falhas de armazenamento. Não envia textos a serviços externos nem exige credenciais.

## Novidades da versão 4.0
- Visual novo "Aurora": barra lateral flutuante, tipografia Plus Jakarta Sans, temas claro e escuro revisados.
- Painel dividido em páginas com abas: Hoje, Progresso (nível, números, constância, quizzes) e Ferramentas.
- Pomodoro e Configurações organizados em abas para reduzir a rolagem.
- Busca global e paleta de comandos: `Ctrl+K` ou `/`. Atalhos de teclado: `?`.
- Flashcards com repetição espaçada (1, 3, 7, 14 e 30 dias) e "Revisão do dia"; notas Errei/Lembrei/Fácil (teclas 1, 2, 3).
- Pomodoro com meta diária e som ambiente gerado no navegador (ruído branco, marrom e chuva).
- Planejamento com adição rápida (termine com "amanhã" para agendar) e botão para iniciar foco em uma tarefa.
- Anotações com pré-visualização em Markdown.
- Resolver por foto: tire foto da questão, o texto é lido no aparelho (OCR), e a IA mostra resposta, passo a passo, o porquê, a matéria, as alternativas erradas e uma dica; com histórico, salvar nas anotações e continuar no Mentor.
- Leitura de foto reforçada: correção de iluminação, nitidez e contraste antes do OCR, segunda leitura automática quando a confiança é baixa, recorte da questão, aviso de foto borrada e "Corrigir texto com IA".
- Jogos para aprender: Corrida de 60 segundos, Verdadeiro ou falso, Jogo da memória e Cálculo relâmpago, com recordes e XP.
- Desafio do dia na página inicial, 14 conquistas no Progresso, gerador de cronograma no Planejamento, calculadora de nota ENEM/SISU com pesos e nota de corte, e página de Fórmulas (Matemática, Física, Química) que vira flashcards.
- Menu lateral com grupos recolhíveis.
