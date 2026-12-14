const productsEl = document.getElementById('products')

function render (products) {
  productsEl.replaceChildren()
  for (const p of products) {
    const card = document.createElement('div')
    card.className = 'card'
    const name = document.createElement('h3')
    name.textContent = p.name
    const desc = document.createElement('p')
    desc.textContent = p.description
    const price = document.createElement('span')
    price.className = 'price'
    price.textContent = Number(p.price).toFixed(2) + ' ¤'
    card.append(name, desc, price)
    productsEl.append(card)
  }
}

async function search (q) {
  const res = await fetch('/rest/products/search?q=' + encodeURIComponent(q))
  const body = await res.json()
  render(body.data || [])
}

document.getElementById('search').addEventListener('submit', (e) => {
  e.preventDefault()
  search(document.getElementById('q').value)
})

document.getElementById('login').addEventListener('submit', async (e) => {
  e.preventDefault()
  const res = await fetch('/rest/user/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: document.getElementById('email').value, password: document.getElementById('password').value })
  })
  const who = document.getElementById('who')
  if (res.ok) {
    const body = await res.json()
    who.textContent = 'Logado como ' + body.authentication.umail
  } else {
    who.textContent = 'Login inválido'
  }
})

search('')
