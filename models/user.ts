/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type InferAttributes, type InferCreationAttributes, Model, DataTypes, type CreationOptional, type Sequelize } from 'sequelize'
import * as security from '../lib/insecurity'

class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare id: CreationOptional<number>
  declare email: string
  declare password: string
  declare role: CreationOptional<string>
}

const UserModelInit = (sequelize: Sequelize) => {
  User.init(
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      email: { type: DataTypes.STRING, unique: true },
      password: {
        type: DataTypes.STRING,
        set (clearTextPassword: string) {
          this.setDataValue('password', security.hashPassword(clearTextPassword))
        }
      },
      role: {
        type: DataTypes.STRING,
        defaultValue: 'customer',
        validate: { isIn: [['customer', 'admin']] }
      }
    },
    { tableName: 'Users', paranoid: true, sequelize }
  )
}

export { User as UserModel, UserModelInit }
