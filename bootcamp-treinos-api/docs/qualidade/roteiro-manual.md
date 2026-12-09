# Roteiro manual de interface, acessibilidade e E2E

Roteiro preparado para execução posterior. Use um ambiente separado de demonstração com dados sintéticos. Fluxos de escrita ficam restritos a uma instância confirmada no banco de testes. Para OAuth Google, use apenas uma conta de teste autorizada. As execuções automatizadas já cobrem a validação da sessão e simulam a IA sem rede.

| ID | Fluxo | Passos | Resultado esperado | Evidência a coletar |
| --- | --- | --- | --- | --- |
| MAN-01 | Login em /auth | Acionar login Google; cancelar uma vez; repetir e concluir com a conta de teste. | Cancelamento permite tentar novamente; login válido abre a aplicação autenticada. | Capturas com dados pessoais ocultos e percurso observado. |
| MAN-02 | Treino de ponta a ponta | Entrar, localizar treino ativo na home, abrir o dia, iniciar, recarregar, concluir e voltar à home e a /stats. | Sessão continua na recarga, um segundo início simultâneo não cria duplicata e indicadores refletem a conclusão. | Estado inicial e final, horário da execução e respostas HTTP sanitizadas. |
| MAN-03 | Coach IA | Abrir /onboarding ou a entrada do Coach, enviar uma mensagem de teste e acompanhar a resposta. Exercitar o caminho de erro em ambiente com provedor simulado. | Envio e resposta progressiva aparecem; a interface comunica falha e permite recuperação. | Gravação curta ou capturas e condição do mock. |
| MAN-04 | Teclado e foco | Em /auth, home e tela de treino, usar Tab, Shift+Tab, Enter, Espaço e Esc nos controles aplicáveis. | Ordem compreensível, foco visível, acionamento sem mouse e retorno de foco após fechar sobreposição, quando houver. | Lista dos controles, ordem e ponto de eventual bloqueio. |
| MAN-05 | Leitor de tela | Usar Narrador do Windows ou NVDA. Percorrer cabeçalhos, botões, campos e avisos. Iniciar e concluir um treino. | Controles têm nomes compreensíveis e alterações de estado ou erros podem ser percebidos. | Nome anunciado, tela e passo. |
| MAN-06 | Legibilidade, contraste e zoom | Conferir modo móvel e zoom de 200%; usar ferramenta de contraste para texto secundário, ícones e foco. | Conteúdo permanece legível, controles principais ficam acessíveis e os estados têm indicação além de cor. | Medidas registradas com elemento, estado, tamanho da janela e ferramenta. |

Para cada execução, registre data, navegador, ambiente, resultado esperado, resultado obtido e vínculo com a evidência. Oculte cookies, tokens, e-mails e outros dados pessoais.
