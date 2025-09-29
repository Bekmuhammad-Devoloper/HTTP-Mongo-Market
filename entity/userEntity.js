const { v4 } = require('uuid')

class UserEntity {
    constructor(username, email, password) {
        this.id = v4()
        this.username = username;
        this.email = email;
        this.password = password;
    }
}

module.exports = { UserEntity }