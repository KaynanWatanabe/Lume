[README.md](https://github.com/user-attachments/files/35972821/README.md)
# Lume Cosméticos

Loja virtual fictícia de esmaltes, criada como projeto final do Estudo Dirigido de desenvolvimento web. Nenhuma compra ou envio é realizado de verdade.

## O que a aplicação faz

- **Página inicial** (`index.html`): apresentação da marca, mensagem de boas-vindas, explicação de como a loja funciona e formulário de contato com validação.
- **Produtos** (`produtos.html`): catálogo, carrinho, troca de moeda e consulta de CEP.
  - Carrinho com quantidades, subtotal e total, salvo no `localStorage`.
  - Preços em real ou dólar, com cotação da API [Frankfurter](https://frankfurter.dev).
  - Consulta de CEP na API [ViaCEP](https://viacep.com.br), com painel de endereço e simulação de frete. A finalização da compra exige o frete calculado.

## Tecnologias

HTML5, CSS3 (grid, flexbox, media queries) e JavaScript puro, sem frameworks.

## Estrutura

```
index.html
produtos.html
css/style.css
js/script.js     animação ao rolar, boas-vindas e formulário de contato
js/carrinho.js   carrinho, troca de moeda e consulta de CEP
js/apis.js       ViaCEP, Frankfurter e regra do frete
images/
```

## Como executar

Abra `index.html` no navegador. As APIs precisam de internet. Se alguma estiver fora do ar, o site avisa e continua funcionando.

## Observação sobre o frete

O valor e o prazo são uma simulação: R$ 14,90 e 3 dias úteis no Sudeste, com mais R$ 8,00 e 2 dias úteis por região de distância. A ViaCEP fornece apenas o estado.
