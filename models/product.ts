/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type InferAttributes, type InferCreationAttributes, Model, DataTypes, type CreationOptional, type Sequelize } from 'sequelize'

class Product extends Model<InferAttributes<Product>, InferCreationAttributes<Product>> {
  declare id: CreationOptional<number>
  declare name: string
  declare description: string
  declare price: number
}

const ProductModelInit = (sequelize: Sequelize) => {
  Product.init(
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING, allowNull: false, validate: { len: [1, 255] } },
      description: { type: DataTypes.STRING, validate: { len: [0, 1000] } },
      price: { type: DataTypes.DECIMAL, allowNull: false, validate: { isDecimal: true, min: 0 } }
    },
    { tableName: 'Products', paranoid: true, sequelize }
  )
}

export { Product as ProductModel, ProductModelInit }
