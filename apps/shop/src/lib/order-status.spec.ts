import assert from 'node:assert/strict'
import test from 'node:test'
import {
  formatOrderDate,
  getOrderProgressIndex,
  getOrderProgressTitle,
  getOrderStatusLabel,
  getPaymentStatusLabel,
} from './order-status'

test('order and payment labels match the back-office statuses', () => {
  assert.equal(getPaymentStatusLabel('confirme'), 'Confirmé')
  assert.equal(getPaymentStatusLabel('a_verifier'), 'À vérifier')
  assert.equal(getOrderStatusLabel('preparee'), 'Prête au retrait')
  assert.equal(getOrderStatusLabel('unknown-status'), 'En cours')
})

test('order progress follows preparation, pickup readiness and collection', () => {
  assert.equal(getOrderProgressIndex('paiement_en_attente'), -1)
  assert.equal(getOrderProgressIndex('nouvelle'), 0)
  assert.equal(getOrderProgressIndex('preparee'), 1)
  assert.equal(getOrderProgressIndex('traitee'), 2)
  assert.equal(getOrderProgressIndex('annulee'), null)
})

test('order progress titles describe the current state', () => {
  assert.equal(getOrderProgressTitle('nouvelle'), 'Votre commande est en préparation.')
  assert.equal(getOrderProgressTitle('annulee'), 'Cette commande est annulée.')
  assert.equal(
    getOrderProgressTitle('paiement_a_verifier'),
    'Votre paiement est en cours de vérification.',
  )
})

test('order dates are formatted in French', () => {
  assert.match(formatOrderDate('2026-07-21T12:00:00.000Z'), /mardi 21 juillet 2026/)
})
