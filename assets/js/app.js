const menuButton = document.querySelector('.menu-toggle')
const nav = document.querySelector('.nav')

if (menuButton && nav) {
  menuButton.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open')
    document.body.classList.toggle('menu-open', isOpen)
    menuButton.setAttribute('aria-expanded', String(isOpen))
    menuButton.setAttribute(
      'aria-label',
      isOpen ? 'Закрыть меню' : 'Открыть меню',
    )
  })

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('open')
      document.body.classList.remove('menu-open')
      menuButton.setAttribute('aria-expanded', 'false')
    })
  })
}

document.querySelectorAll('[data-year]').forEach((element) => {
  element.textContent = new Date().getFullYear()
})

const bookingForm = document.querySelector('#booking-form')

if (bookingForm) {
  const checkin = document.querySelector('#checkin')
  const checkout = document.querySelector('#checkout')
  const adults = document.querySelector('#adults')
  const children = document.querySelector('#children')

  const summaryDates = document.querySelector('#summary-dates')
  const summaryGuests = document.querySelector('#summary-guests')
  const summaryNights = document.querySelector('#summary-nights')
  const summaryTotal = document.querySelector('#summary-total')
  const formStatus = document.querySelector('#form-status')

  const pricePerNight = 14000
  const today = new Date()
  const todayISO = toISODate(today)

  checkin.min = todayISO
  checkout.min = todayISO

  function toISODate(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  function parseLocalDate(value) {
    if (!value) return null

    const [year, month, day] = value.split('-').map(Number)
    return new Date(year, month - 1, day)
  }

  function formatDate(value) {
    const date = parseLocalDate(value)

    return date
      ? new Intl.DateTimeFormat('ru-RU', {
          day: 'numeric',
          month: 'short',
        }).format(date)
      : ''
  }

  function getNightCount() {
    const start = parseLocalDate(checkin.value)
    const end = parseLocalDate(checkout.value)

    if (!start || !end) return 0

    return Math.round((end - start) / 86400000)
  }

  function guestWord(count) {
    const mod10 = count % 10
    const mod100 = count % 100

    if (mod10 === 1 && mod100 !== 11) return 'гость'
    if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) {
      return 'гостя'
    }

    return 'гостей'
  }

  function updateSummary() {
    const nights = getNightCount()
    const guestCount = Number(adults.value) + Number(children.value)

    summaryGuests.textContent = `${guestCount} ${guestWord(guestCount)}`

    if (checkin.value && checkout.value && nights > 0) {
      summaryDates.textContent = `${formatDate(checkin.value)} — ${formatDate(checkout.value)}`
      summaryNights.textContent = String(nights)
      summaryTotal.textContent = `${new Intl.NumberFormat('ru-RU').format(nights * pricePerNight)} ₽`
    } else {
      summaryDates.textContent = 'Не выбраны'
      summaryNights.textContent = '—'
      summaryTotal.textContent = '—'
    }
  }

  checkin.addEventListener('change', () => {
    if (!checkin.value) return

    const minimumCheckout = parseLocalDate(checkin.value)
    minimumCheckout.setDate(minimumCheckout.getDate() + 2)

    checkout.min = toISODate(minimumCheckout)

    if (!checkout.value || parseLocalDate(checkout.value) < minimumCheckout) {
      checkout.value = toISODate(minimumCheckout)
    }

    updateSummary()
  })

  ;[checkout, adults, children].forEach((field) => {
    field.addEventListener('change', updateSummary)
  })

  bookingForm.addEventListener('submit', (event) => {
    event.preventDefault()

    const nights = getNightCount()

    if (nights < 2) {
      formStatus.textContent = 'Выберите проживание минимум на 2 ночи.'
      return
    }

    /*
      Демо-отправка. Для реального получения заявок:
      1. подключите Formspree / Netlify Forms;
      2. либо отправляйте FormData на собственный API.
    */

    formStatus.textContent =
      'Спасибо! Заявка сформирована. Мы свяжемся с вами для подтверждения.'
  })

  updateSummary()
}
