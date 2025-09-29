const { v4 } = require('uuid')

class OrderEntity {
    constructor(userId, productId, quantity) {
        this.id = v4()
        this.userId = userId;
        this.productId = productId;
        this.quantity = quantity;
    }
}

module.exports = { OrderEntity }