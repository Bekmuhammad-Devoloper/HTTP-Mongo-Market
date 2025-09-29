async function bodyParser(req) {
    return new Promise((res) => {
        let data = ''

        req.on("data", (chunk) => {
            data += chunk.toString()
        })

        req.on("end", () => {
            let body = {}

            if (data.length) {
                body = JSON.parse(data)
            }
            res(body)
        })
    })
}

module.exports = { bodyParser }