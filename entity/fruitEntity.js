const { v4 } = require('uuid')

class FruitEntity {
    constructor(name, price, categoryId, stock) {
        this.id = v4();
        this.name = name;
        this.price = price;
        this.categoryId = categoryId;
        this.stock = stock;
    }
}

module.exports = { FruitEntity }