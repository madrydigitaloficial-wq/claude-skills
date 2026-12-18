# Prompts prontos

Troque o que está entre colchetes. Funcionam em qualquer sessão do Claude Code com o plugin `studio`.

## 1. Motion de produto a partir do site e de uma referência

```
Crie um motion de [20] segundos em [9:16 e 16:9] para [produto] ([link do site]).
1. Visite o site com o capturar-marca.mjs e salve logo, cores, fontes e prints em [produto]/assets.
   Liste o que achou ANTES de animar.
2. Estude a referência [arquivo ou link] com o estudar-referencia.mjs e escreva a análise do motion designer.
   Mantenha a ESTRUTURA e o ritmo da referência; troque todo o conteúdo pelo meu produto.
3. História: [gancho] → [problema] → [virada] → [prova] → [CTA "texto do botão"].
4. Trilha original a [120] BPM sintetizada em código (trilha-batida.mjs), efeitos nas ações visíveis.
5. Direção: [o que você quer sentir: premium, energético, minimalista, 3D...].
Mostre a grade de batidas como tabela antes de escrever código. Renderize só depois da minha aprovação.
Depois de aprovado, salve a marca em marca.md.
```

## 2. Estudar uma referência como motion designer

```
Aja como um motion designer profissional. Analise [referencia.mp4] quadro a quadro
(rode o estudar-referencia.mjs e olhe todas as folhas). Descreva com números: estrutura e tempos,
duração dos planos, cada tipo de movimento (curva, duração em quadros, stagger), câmera, camadas,
tipografia, cores, transições, estilo dos assets e som. Termine com os 3 detalhes que fazem parecer caro.
```

## 3. Recriar e comparar lado a lado

```
Recrie [referencia.mp4] com os assets do meu produto, mantendo movimentos, ritmo e composição.
Renderize uma prévia e rode o lado-a-lado.mjs com a referência. Liste as diferenças de movimento,
tempo, cor e composição, corrija as 3 maiores e repita até ficar praticamente igual em ritmo e acabamento.
```

## 4. Ciclo de crítica

```
Estude a prévia [previa.mp4] com o estudar-referencia.mjs. Dê nota de 1 a 10 para gancho, legibilidade,
movimento, sincronia, consistência, marca, acabamento e som. Liste P0/P1/P2, corrija os 3 piores e
renderize de novo. Repita até todas as notas passarem de 8 (máximo 4 voltas).
```

## 5. Salvar o estilo como skill

```
Esse vídeo ficou como eu queria. Crie uma skill chamada "[nome do estilo]" que reproduza este estilo
sempre: invariantes, visual fixo (fontes, cores, tamanhos, fundo, legendas), blocos que mudam por vídeo,
grade típica, prompts que funcionaram e o que eu recusei. Use propose_skills.
```

## 6. Dez ângulos de um vídeo que deu certo

```
Com a skill "[nome do estilo]", faça 10 variações do vídeo [nome]:
- 5 com ganchos diferentes (pergunta, resultado, contraste, erro comum, número) e o mesmo desenvolvimento;
- 5 com o mesmo gancho e desenvolvimentos diferentes (prova, passo a passo, antes/depois, objeção, história).
Uma grade de batidas por vídeo, uma prévia por vez, folha de contato de cada um, nomes com o ângulo.
```

## 7. Dez ideias novas no mesmo estilo

```
Com a skill "[nome do estilo]", proponha 10 ideias de vídeo sobre [tema] para [público], com gancho e
história em 5 linhas cada. Depois que eu escolher, produza uma por vez seguindo o método do studio-motion-pro.
```

## 8. Profundidade em uma foto

```
Pegue [foto.jpg], rode o profundidade.py e monte uma cena de 4 s: fundo.jpg atrás, o título "[texto]"
no meio, frente.png na frente, câmera com push lento e o título entrando por trás da pessoa.
```
