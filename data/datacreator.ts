/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { UserModel } from '../models/user'
import { ProductModel } from '../models/product'

export const users = [
  { email: 'admin@juice-sh.op', password: 'admin123', role: 'admin' },
  { email: 'jim@juice-sh.op', password: 'ncc-1701', role: 'customer' }
]

const products = [
  { name: 'Apple Juice (1000ml)', description: 'The all-time classic.', price: 1.99 },
  { name: 'Orange Juice (1000ml)', description: 'Made from oranges hand-picked by Uncle Dittmeyer.', price: 2.99 },
  { name: 'Eggfruit Juice (500ml)', description: 'Now with even more exotic flavour.', price: 8.99 },
  { name: 'Raspberry Juice (1000ml)', description: 'Made from blended Raspberry Pi, water and sugar.', price: 4.99 },
  { name: 'Banana Juice (1000ml)', description: 'Monkeys love it the most.', price: 1.99 }
]

export async function datacreator () {
  for (const user of users) await UserModel.create(user)
  for (const product of products) await ProductModel.create(product)
}

// Creates the admin account from ADMIN_EMAIL / ADMIN_PASSWORD when both are set and no user with that
// e-mail exists yet. Without both variables no admin is created.
export async function provisionAdmin () {
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password) return
  const existing = await UserModel.findOne({ where: { email }, paranoid: false })
  if (existing) return
  await UserModel.create({ email, password, role: 'admin' })
}
