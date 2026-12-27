// ==UserScript==
// @name         Card Keybinds
// @version      1.3
// @description  Keybinds using hotkeys-js
// @author       Kractero
// @noframes
// @match        https://www.nationstates.net/*
// @require      https://unpkg.com/hotkeys-js/dist/hotkeys-js.min.js
// @grant        unsafeWindow
// @grant        window.close
// ==/UserScript==

;(function () {
  if (window.location.href.includes('nation=') && !document.querySelector('#loggedin')) {
    return
  }

  ;('use strict')

  const generalRegionWhitelist = [
    'Ambition',
    'Remembrance',
    'Archive',
    'The Burning Legion',
    'Herta Space Station',
    'Koprulu Sector',
    'Simulated Universe',
  ]

  let ask_match = document.querySelectorAll('.cardauctionunmatchedrow-bid .cardprice')[
    document.querySelectorAll('.cardauctionunmatchedrow-bid .cardprice').length - 1
  ]
  let bid_match = document.querySelector('#lowest_matchable_bid_price > .cardprice_buy')
  let mv_match = document.querySelector('.deckcard-card-stats tr:nth-child(6) td:last-child')
  ask_match = ask_match ? ask_match.textContent : 0
  bid_match = bid_match ? bid_match.textContent : 0
  mv_match = mv_match ? mv_match.textContent : 0

  hotkeys(`s,num_9`, function (event) {
    event.preventDefault()
    if (event.repeat) return
    if (!window.location.href.includes('season')) {
      // This has been fucked forever, fix later
      if (cards.length > 1) {
        const url = cards[currentCard].querySelector('.deckcard-info-cardlink a').getAttribute('href')
        const newTab = window.open(`${url}`, '_blank')
      } else {
        cards[currentCard].querySelector('.deckcard-info-cardlink a').click()
      }
    }
    document.querySelector('th[data-mode="sell"').click()
    if (ask_match && ask_match > 0) {
      document.querySelector('input.auctionbid[name="auction_ask"]').value = ask_match
    }
    const askbox = document.querySelector('.mode-sell button')
    askbox.focus()
    askbox.select()
  })
  hotkeys(`b`, function (event) {
    event.preventDefault()
    document.querySelector('th[data-mode="buy"').click()
    if (mv_match && mv_match > 0) {
      document.querySelector('input.auctionbid[name="auction_bid"]').value = mv_match
    }
    const bidbox = document.querySelector('input.auctionbid[name="auction_bid"]')
    bidbox.focus()
    bidbox.select()
    document.querySelectorAll('#cardauctionoffertable button')[1].focus()
  })

  hotkeys(`shift+b`, function (event) {
    event.preventDefault()
    document.querySelector('th[data-mode="buy"').click()
    if (bid_match && bid_match > 0) {
      document.querySelector('input.auctionbid[name="auction_bid"]').value = bid_match
    }
    const bidbox = document.querySelector('input.auctionbid[name="auction_bid"]')
    bidbox.focus()
    bidbox.select()
    document.querySelectorAll('#cardauctionoffertable button')[1].focus()
  })

  hotkeys(`y`, function (event) {
    event.preventDefault()
    if (event.repeat) return
    if (document.querySelector('.disabledForSimultaneity')) return
    const stuff = document.querySelectorAll('.cardauctionunmatchedrow-ask .cardprice')
    if (stuff.length === 0) return
    for (let i = 0; i < stuff.length; i++) {
      stuff[i].click()
    }
    if (document.querySelector('button[name=remove_ask_price]')) {
      document.querySelector('button[name=remove_ask_price]').click()
      document.querySelectorAll('form input[type="submit"], form button').forEach(b => {
        b.disabled = true
        b.classList.add('disabledForSimultaneity')
      })
    }
  })

  hotkeys(`u`, function (event) {
    event.preventDefault()
    if (event.repeat) return
    if (document.querySelector('.disabledForSimultaneity')) return
    const stuff = document.querySelectorAll('.cardauctionunmatchedrow-bid .cardprice')
    if (stuff.length === 0) return
    for (let i = 0; i < stuff.length; i++) {
      stuff[i].click()
    }
    if (document.querySelector('button[name=remove_bid_price]')) {
      document.querySelector('button[name=remove_bid_price]').click()
      document.querySelectorAll('form input[type="submit"], form button').forEach(b => {
        b.disabled = true
        b.classList.add('disabledForSimultaneity')
      })
    }
  })

  const cards = Array.from(document.querySelectorAll('.deckcard-container'))

  cards.forEach(card => {
    const junkButton = card.querySelector('.deckcard-junk-button')
    const rarity = junkButton?.dataset.rarity
    const marketValueText = card.querySelector('.deckcard-card-mv')?.textContent
    let cardTitle = card.querySelector('.rlink')
    if (cardTitle) cardTitle = cardTitle.textContent
    const marketValue = Number(marketValueText?.replaceAll(/[^0-9.]/g, '')) || NaN
    const isLootBoxPage = window.location.href.includes('open_loot_box')
    const shouldCheckMarketValue = !isNaN(marketValue) || isLootBoxPage
    if (
      generalRegionWhitelist.includes(cardTitle) ||
      (shouldCheckMarketValue ? marketValue >= 5 : false) ||
      rarity === 'legendary'
    ) {
      junkButton.remove()
    } else {
      junkButton.dataset.rarity = 'uncommon'
    }
  })

  if (cards.length <= 0) return

  let currentCard = 0
  const giftButtons = document.querySelectorAll('.deckcard-info-cardbuttons :not(.deckcard-junk-button)')
  cards[currentCard].style.border = 'thick solid #32006e'
  const highlightCurrentCard = () => {
    cards.forEach(junk => (junk.style.border = ''))
    cards[currentCard].style.border = 'thick solid #32006e'
    cards[currentCard].scrollIntoView({ behavior: 'auto', block: 'center', inline: 'center' })
  }

  hotkeys(`l,right,num_6`, function (event) {
    event.preventDefault()
    if (currentCard < cards.length - 1) {
      cards[currentCard + 1]
      currentCard += 1
      highlightCurrentCard()
    }
  })

  hotkeys(`h,left,num_4`, function (event) {
    event.preventDefault()
    if (currentCard > 0) {
      currentCard -= 1
      highlightCurrentCard()
    }
  })

  hotkeys(`j,num_5,down`, function (event) {
    event.preventDefault()
    if (event.repeat) return
    if (document.querySelector('.disabledForSimultaneity')) return
    if (!window.location.href.includes('card')) {
      let junkButton = cards[currentCard].querySelector('.deckcard-junk-button')
      if (junkButton) {
        const $ = unsafeWindow.$
        const onDone = function (e, xhr, settings) {
          if (!settings.url.includes('a=junkcard')) return
          $(unsafeWindow.document).off('ajaxComplete', onDone)
          document.querySelectorAll('.disabledForSimultaneity').forEach(b => {
            b.disabled = false
            b.classList.remove('disabledForSimultaneity')
          })
        }
        $(unsafeWindow.document).on('ajaxComplete', onDone)
        junkButton.click()
        document.querySelectorAll('form input[type="submit"], form button, .deckcard-junk-button').forEach(b => {
          b.disabled = true
          b.classList.add('disabledForSimultaneity')
        })
        cards[currentCard].style.border = ''
        cards.splice(currentCard, 1)

        if (currentCard >= cards.length) {
          currentCard = cards.length - 1
        }

        highlightCurrentCard()
      }
      while (!junkButton && currentCard < cards.length - 1) {
        currentCard += 1
        highlightCurrentCard()
        junkButton = cards[currentCard]?.querySelector('.deckcard-junk-button')
      }
    }
  })

  if (window.location.href.indexOf('/gift=1') > -1) {
    let url = new URL(window.location.href)
    const giftto = url.searchParams.get('giftto')
    if (giftto) {
      document.querySelector('input[name="entity_name"').value = url.searchParams.get('giftto')
      document.querySelector('input[name="entity_name"').focus()
    } else {
      const card = document.querySelector('.deckcard-container .deckcard')
      const season = card.getAttribute('data-season')
      const region = card.querySelector('.rlink')?.textContent
      let rarity
      if (season === '4' && season === '5') {
        rarity = card.querySelector('.rarity').textContent
      } else {
        rarity = getComputedStyle(card.querySelector('.deckcard-category'), ':before')
          .getPropertyValue('content')
          .replaceAll('"', '')
          .toLowerCase()
      }

      const mv = document.querySelector('.shiny > tbody:nth-child(1) > tr:nth-child(6) > td:nth-child(2)').textContent
      if (rarity === 'epic') document.querySelector('input[name="entity_name"').value = 'TB Type L'
      if (rarity === 'ultra-rare') document.querySelector('input[name="entity_name"').value = 'TB Type S'
      if (rarity === 'rare') document.querySelector('input[name="entity_name"').value = 'TB Type A'
      if (rarity === 'uncommon') document.querySelector('input[name="entity_name"').value = 'Qingque'
      if (rarity === 'common') document.querySelector('input[name="entity_name"').value = 'Qingque'
      if (rarity === 'common') document.querySelector('input[name="entity_name"').value = 'Qingque'
      if (generalRegionWhitelist.includes(region))
        document.querySelector('input[name="entity_name"').value = 'Genius Society'
      if (Number(document.querySelector('.deckcard-card-stats tr:nth-child(6) > td:nth-child(2)').textContent) > 10)
        document.querySelector('input[name="entity_name"').value = 'Qingque'
      if (region === 'Herta Space Station') document.querySelector('input[name="entity_name"').value = 'Kractero'
      if (rarity === 'legendary') document.querySelector('input[name="entity_name"').value = 'Kractero'
      document.getElementsByName('send_gift')[0].focus()
    }
  }

  hotkeys(`g,num_8,up`, function (event) {
    event.preventDefault()
    if (event.repeat) return
    if (window.location.href.includes('deck')) {
      if (cards.length > 1) {
        const url = cards[currentCard].querySelector('.deckcard-info-cardlink a').getAttribute('href')
        const newTab = window.open(`${url}/gift=1`, '_blank')
      } else {
        cards[currentCard].querySelector('.deckcard-info-cardbuttons :not(.deckcard-junk-button)').click()
      }
    }
  })

  hotkeys(`num_add`, function (event) {
    event.preventDefault()
    if (event.repeat) return
    window.location.href = 'https://www.nationstates.net/page=deck'
  })

  hotkeys(`num_subtract`, function (event) {
    event.preventDefault()
    window.close()
  })
})()
