---
name: marka-klienta
description: Marka klienta tego projektu – kolory, fonty, ton komunikacji i dane firmy. Użyj przy każdej zmianie wyglądu lub tekstów na stronie. UZUPEŁNIJ przy starcie projektu.
---

# Marka: [NAZWA KLIENTA]

## Kim jest klient
[Branża, oferta, główny klient docelowy, co ma się wydarzyć na stronie – główne CTA.]

## Ton komunikacji
- Po polsku, [na „Ty” / na „Państwo”], konkretnie.
- [Słowa i zwroty, których używamy / których unikamy.]

## Wygląd
Tokeny w `src/styles/global.css` (`@theme`): `bg`, `surface`, `line`, `ink`, `muted`, `accent`, `accent-ink`, fonty `sans` i `display`.

| token | wartość | użycie |
|---|---|---|
| accent | [#hex] | przyciski, wyróżnienia |
| ink | [#hex] | nagłówki i tekst |
| bg / surface | [#hex] / [#hex] | tło / karty |

Fonty: [nazwa] – instaluj lokalnie przez `@fontsource-variable/*` (bez Google Fonts, RODO).

Zasady: kontrast tekstu min. 4.5:1, bez fioletowych gradientów i emoji, linki w tekście podkreślone.

## Dane firmy
Edytowane w panelu („Dane firmy”). W kodzie nie wpisujemy danych firmy na sztywno.
