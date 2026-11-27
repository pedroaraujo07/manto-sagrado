# Manto Sagrado — Catálogo, Colecionismo & Duelo de Camisas

![Status](https://img.shields.io/badge/Status-Conclu%C3%ADdo-10B981?style=for-the-badge)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![WCAG](https://img.shields.io/badge/Acessibilidade-WCAG%20AA%2FAAA-064E3B?style=for-the-badge)

> Plataforma web interativa dedicada à cultura das camisas de futebol (clubes e seleções), unindo catálogo filtrável, gestão pessoal de coleção ("Meu Vestiário") e gamificação por meio de batalhas 1x1 ("Duelo de Mantos").

**Acesse o projeto online:** [https://pedroaraujo07.github.io/manto-sagrado/](https://pedroaraujo07.github.io/manto-sagrado/)  
*(Nota: Certifique-se de ativar o GitHub Pages nas configurações do repositório para habilitar este link).*

---

## Sobre o Projeto

O **Manto Sagrado** foi desenvolvido como projeto final da disciplina de **Desenvolvimento de Interfaces (2/2026)**. O objetivo principal é aplicar boas práticas de **UI/UX Design**, **Arquitetura Front-end**, **Psicologia das Cores** e **Acessibilidade Web (WCAG)** em uma aplicação temática voltada para colecionadores e apaixonados por futebol.

### Funcionalidades Principais

* **Minijogo "Duelo de Mantos":** Sistema de votação interativa 1x1 onde o usuário escolhe entre duas camisas icônicas, atualizando dinamicamente o ranking das mais votadas pela comunidade.
* **Catálogo Inteligente & Filtros Combinados:** Busca em tempo real por nome do clube, seleção, jogador ou ano, combinada com filtros por país, liga/competição e categoria.
* **Meu Vestiário (Gestão de Coleção):** Permite adicionar camisas possuídas registrando detalhes personalizados como **nome estampado**, **número**, **tamanho** e **estado de conservação** (com persistência via `localStorage`).
* **Lista de Desejos (Wishlist):** Marcação rápida de camisas desejadas para futuras aquisições.
* **Carrossel de Destaques & Cards Explicativos:** Vitrine rotativa na página inicial e guia visual de onboarding para novos usuários.
* **Autenticação Simulada & Contato:** Fluxo de login de colecionador com estado persistente na barra de navegação e formulário de contato/sugestão validado via JavaScript.
* **Barra de Acessibilidade Completa:**
  * Alternância entre **Modo Claro (Light Mode)** e **Modo Escuro (Dark Mode)**.
  * Controle dinâmico de tipografia (**A+** aumentar fonte, **A-** diminuir fonte e **Reset**).
  * Modo de **Alto Contraste** e navegação semântica compatível com leitores de tela (`ARIA` e foco visível).

---

## Identidade Visual, Psicologia das Cores e WCAG

O sistema de design segue a proporção **60-30-10**, garantindo que a interface funcione como uma galeria limpa sem competir visualmente com as cores vibrantes dos uniformes:

| Papel | Cor | HEX | Aplicação e Justificativa |
| :--- | :--- | :--- | :--- |
| **Base (60%)** | Branco Gelo / Grafite Profundo | `#F8FAFC` / `#0F172A` | Fundos principais (Claro/Escuro) para reduzir fadiga visual e destacar as imagens. |
| **Estrutura (30%)** | Verde Gramado Escuro | `#064E3B` | Cabeçalho, rodapé e elementos estruturais, evocando tradição e o campo de jogo. |
| **Ação / CTA (10%)** | Verde Esmeralda | `#10B981` | Botões principais, votos e confirmações, estimulando interatividade e dinamismo. |
| **Gamificação** | Dourado Troféu | `#F59E0B` | Ícones de wishlist, ranking e medalhas, remetendo a conquistas e exclusividade. |

* **Conformidade WCAG:** Os pares de texto e fundo foram validados para atingir níveis **AA e AAA** de contraste (proporção superior a `13:1` nos textos principais em ambos os temas).

---

## Tecnologias Utilizadas

* **HTML5 Semântico:** Estruturação acessível com uso adequado de landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`) e atributos ARIA.
* **CSS3 Moderno:** Estilização responsiva (*Mobile-First*), variáveis CSS (`:root`) para troca instantânea de temas, Flexbox e CSS Grid.
* **JavaScript (ES6+):** Manipulação do DOM, lógica de filtros combinados, algoritmo de pareamento do minijogo, validação de formulários e persistência local com `localStorage`.
* **Git & GitHub:** Controle de versão incremental e hospedagem estática.
