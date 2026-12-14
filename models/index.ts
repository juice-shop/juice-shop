/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { Sequelize } from 'sequelize'
import { ProductModelInit } from './product'
import { UserModelInit } from './user'

let sequelize = createSequelize()

function createSequelize (options?: { inMemory?: boolean }) {
  return new Sequelize({
    dialect: 'sqlite',
    storage: options?.inMemory ? ':memory:' : 'data/juiceshop.sqlite',
    logging: false
  })
}

function initModels (seq: Sequelize) {
  ProductModelInit(seq)
  UserModelInit(seq)
}

function setSequelize (seq: Sequelize) {
  sequelize = seq
}

initModels(sequelize)

export { sequelize, createSequelize, initModels, setSequelize }
