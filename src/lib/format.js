const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})
export const formatPrice = (n) => currency.format(Number(n) || 0)

const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
export const formatDate = (d) => (d ? dateFmt.format(new Date(d)) : '—')
