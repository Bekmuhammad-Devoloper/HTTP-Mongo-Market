const fs = require('node:fs').promises;

class Repository {
    #dir;
    constructor(dir) {
        this.#dir = dir;
    }

    async read() {
        try {
            let data = await fs.readFile(this.#dir, 'utf8')
            if (data) {
                data = JSON.parse(data)
            } else {
                data = []
            }
            return data;
        } catch (error) {
            if (error.code === 'ENOENT') {
                return [];
            }
            throw error;
        }
    }

    async write(data) {
        await fs.writeFile(this.#dir, JSON.stringify(data, null, 2), 'utf8')
    }

    async writeNewData(data) {
        if (Array.isArray(data)) {
            await this.write(data)
            return data;
        }
        else {
            const allData = await this.read()
            allData.push(data)
            await this.write(allData)
            return data; 
        }
    }
}

module.exports = { Repository }