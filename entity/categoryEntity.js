const { v4 } = require('uuid')

class CategoryEntity {
    constructor(name, description) {
        this.id = v4();
        this.name = name;
        this.description = description;
    }
}

module.exports = { CategoryEntity }