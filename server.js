const http = require("node:http")
const url = require("node:url")
const path = require("node:path")
const { ResData } = require("./lib/resData")
const { UserEntity } = require('./entity/userEntity')
const { Repository } = require("./lib/repository")
const { bodyParser } = require('./lib/bodyParser')
const { CategoryEntity } = require("./entity/categoryEntity")
const { FruitEntity } = require('./entity/fruitEntity')
const { OrderEntity } = require('./entity/orderEntity')

const categoryDir = path.join(__dirname, "database", "categories.json")
const categoryRepo = new Repository(categoryDir)

const userDir = path.join(__dirname, 'database', 'users.json')
const userRepo = new Repository(userDir)

const fruitDir = path.join(__dirname, 'database', 'fruits.json')
const fruitRepo = new Repository(fruitDir)

const orderDir = path.join(__dirname, 'database', 'orders.json')
const orderRepo = new Repository(orderDir)

async function handleRequest(req, res) {
    const method = req.method;
    const [, module, id, section] = url.parse(req.url).pathname.split('/')
    res.setHeader("Content-Type", "application/json");
    if (module === 'categories') {
        if (method === 'GET' && !id && !section) {
            const getAllData = await categoryRepo.read()

            const response = new ResData(200, 'success', getAllData)
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else if (method === 'GET' && id && !section) {
            const allData = await categoryRepo.read()
            const data = allData.find((c) => c.id === id)
            if (!data) {
                const response = new ResData(404, 'Category not found!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }
            const response = new ResData(200, 'success', data)
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else if (method === 'POST') {
            const body = await bodyParser(req)

            if (!body.name) {
                const response = new ResData(400, 'Please provide a name!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            if (!body.description) {
                const response = new ResData(400, 'Please provide a description!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            const newCategory = new CategoryEntity(body.name, body.description)
            await categoryRepo.writeNewData(newCategory)
            const response = new ResData(201, 'success', newCategory)
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else if (method === 'PUT' && id) {
            const body = await bodyParser(req)
            const data = await categoryRepo.read()
            const categoryIndex = data.findIndex((c) => c.id === id)

            if (categoryIndex === -1) {
                const response = new ResData(400, 'No object found with the given id')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            if (!body.name) {
                const response = new ResData(400, 'Please provide a name!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            if (!body.description) {
                const response = new ResData(400, 'Please provide a description!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            data[categoryIndex].name = body.name;
            data[categoryIndex].description = body.description;
            await categoryRepo.writeNewData(data)
            const response = new ResData(200, 'Update Category!', data[categoryIndex])
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else if (method === 'DELETE' && id) {
            const data = await categoryRepo.read()
            const categoryIndex = data.findIndex((c) => c.id === id)
            if (categoryIndex === -1) {
                const response = new ResData(400, 'No object found with the given id')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }
            const deletedCategory = data.splice(categoryIndex, 1)[0]
            await categoryRepo.writeNewData(data)
            const response = new ResData(200, 'category deleted!', deletedCategory)
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else if (method === 'GET' && id && section === 'products') {
            const allData = await categoryRepo.read()
            const data = allData.find((c) => c.id === id)
            if (!data) {
                const response = new ResData(404, 'Category not found!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }
            const allProduct = await fruitRepo.read()
            const categoryProduct = allProduct.filter((p) => p.categoryId === id)
            const response = new ResData(200, 'Category products retrieved successfully', {
                category: {
                    id: data.id,
                    name: data.name,
                    description: data.description
                },
                products: categoryProduct,
                totalProducts: categoryProduct.length
            })
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else {
            const response = new ResData(404, 'Not found')
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        }
    } else if (module === 'users') {
        if (method === 'GET' && !id && !section) {
            const allData = await userRepo.read()

            const response = new ResData(200, 'success', allData)
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else if (method === 'GET' && id && !section) {
            const allData = await userRepo.read()
            const data = allData.find((u) => u.id === id)
            if (!data) {
                const response = new ResData(404, 'User not found!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }
            const response = new ResData(200, 'success', data)
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else if (method === 'POST' && !id && !section) {
            const body = await bodyParser(req)

            if (!body.username) {
                const response = new ResData(400, 'Please provide a name!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            if (!body.email) {
                const response = new ResData(400, 'Please provide a email!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            if (!body.password) {
                const response = new ResData(400, 'Please provide a password!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }
            const allUsers = await userRepo.read()
            const existingUser = allUsers.find((u) => u.username === body.username)
            if (existingUser) {
                const response = new ResData(400, 'Username already exists!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }
            const newUser = new UserEntity(body.username, body.email, body.password)
            await userRepo.writeNewData(newUser)
            const response = new ResData(201, 'success', newUser)
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else if (method === "POST" && id==='auth' && section === 'login') {
            console.log('Login section reached!'); 

            const body = await bodyParser(req)
            console.log('Request body:', body); 

            if (!body.username) {
                const response = new ResData(400, 'Please provide a username!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            // if (!body.email) {
            //     const response = new ResData(400, 'Please provide a email!')
            //     res.writeHead(response.statusCode)
            //     res.end(JSON.stringify(response))
            //     return
            // }

            if (!body.password) {
                const response = new ResData(400, 'Please provide a password!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            const allUsers = await userRepo.read()
            console.log('All users from database:', allUsers); 

            const user = allUsers.find((u) => u.username === body.username && u.password === body.password)
            console.log('Found user:', user); 

            if (!user) {
                const response = new ResData(401, 'Invalid username or password!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            const response = new ResData(200, 'Login Successfully!', user)
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else if (method === 'PUT' && id && !section) {
            const body = await bodyParser(req)
            const data = await userRepo.read()
            const userIndex = data.findIndex((u) => u.id === id)
            if (userIndex === -1) {
                const response = new ResData(404, 'User not found!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            if (!body.username) {
                const response = new ResData(400, 'Please provide a name!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            if (!body.email) {
                const response = new ResData(400, 'Please provide a email!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            if (!body.password) {
                const response = new ResData(400, 'Please provide a password!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            const allUsers = await userRepo.read()
            const existingUser = allUsers.find((u) => u.username === body.username && u.id !== id)
            if (existingUser) {
                const response = new ResData(400, 'Username already exists!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            data[userIndex].username = body.username;
            data[userIndex].email = body.email;
            data[userIndex].password = body.password;

            const updateUser = await userRepo.writeNewData(data)
            const response = new ResData(200, 'Update user!', updateUser)
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else if (method === 'DELETE' && id) {
            const data = await userRepo.read()
            const userIndex = data.findIndex((u) => u.id === id)
            if (userIndex === -1) {
                const response = new ResData(404, 'User not found!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }
            const deletedUser = data.splice(userIndex, 1)[0]
            await userRepo.writeNewData(data)
            const response = new ResData(200, 'Deleted Users!', deletedUser)
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else if (method === 'GET' && id && section === 'orders') {
            const allData = await userRepo.read()
            const user = allData.find((u) => u.id === id)

            if (!user) {
                const response = new ResData(404, 'User not found!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            const allOrders = await orderRepo.read()
            const userOrder = allOrders.filter((order) => order.userId === id)

            const response = new ResData(200, 'User orders retrieved successfully', userOrder)
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else {
            const response = new ResData(404, 'Not found')
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        }
    } else if (module === 'fruits') {
        if (method === 'GET' && !id && !section) {
            const allData = await fruitRepo.read()
            if (!allData) {
                const response = new ResData(404, 'Fruits not found!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }
            const response = new ResData(200, 'success', allData)
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else if (method === 'GET' && id && !section) {
            const allData = await fruitRepo.read()
            const fruit = allData.find((f) => f.id === id)
            if (!fruit) {
                const response = new ResData(404, 'Fruit not found!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            const response = new ResData(200, 'success', fruit)
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else if (method === 'POST' && !id && !section) {
            const body = await bodyParser(req)

            if (!body.name || typeof body.name !== 'string' || body.name.trim().length === 0) {
                const response = new ResData(400, 'Fruit name must be string and not empty!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            if (!body.price || typeof body.price !== 'number' || body.price <= 0) {
                const response = new ResData(400, 'Fruit price must be number and positive number!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            const allCategory = await categoryRepo.read()
            const category = allCategory.find((c) => c.id === body.categoryId)
            if (!category) {
                const response = new ResData(404, 'There is no category with this ID!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            if (!body.stock || typeof body.stock !== 'number' || body.stock < 0) {
                const response = new ResData(400, 'Stock must be number and positive number!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            const newFruit = new FruitEntity(body.name, body.price, body.categoryId, body.stock)
            await fruitRepo.writeNewData(newFruit)
            const response = new ResData(201, 'Created Fruit successfully!', newFruit)
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else if (method === 'PUT' && id && !section) {
            const body = await bodyParser(req)
            const data = await fruitRepo.read()
            const fruitIndex = data.findIndex((f) => f.id === id)
            if (fruitIndex === -1) {
                const response = new ResData(404, 'Fruit not found!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            if (!body.name || typeof body.name !== 'string' || body.name.trim().length === 0) {
                const response = new ResData(400, 'Fruit name must be string and not empty!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            if (!body.price || typeof body.price !== 'number' || body.price <= 0) {
                const response = new ResData(400, 'Fruit price must be number and positive number!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            const allCategory = await categoryRepo.read()
            const category = allCategory.find((c) => c.id === body.categoryId)
            if (!category) {
                const response = new ResData(404, 'There is no category with this ID!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            if (!body.stock || typeof body.stock !== 'number' || body.stock < 0) {
                const response = new ResData(400, 'Stock must be number and positive number!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            data[fruitIndex].name = body.name
            data[fruitIndex].price = body.price
            data[fruitIndex].categoryId = body.categoryId
            data[fruitIndex].stock = body.stock

            const updateFruit = await fruitRepo.writeNewData(data)
            const response = new ResData(200, 'Update Fruit!', updateFruit)
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else if (method === 'DELETE' && id && !section) {
            const data = await fruitRepo.read()
            const fruitIndex = data.findIndex((f) => f.id === id)
            if (fruitIndex === -1) {
                const response = new ResData(404, 'Fruit not found!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }
            const deletedFruit = data.splice(fruitIndex, 1)[0]
            await fruitRepo.writeNewData(data)
            const response = new ResData(200, 'Deleted Fruit!', deletedFruit)
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else {
            const response = new ResData(404, 'Not found')
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        }
    } else if (module === 'orders') {
        if (method === 'GET' && !id && !section) {
            const allData = await orderRepo.read()
            if (!allData) {
                const response = new ResData(404, 'Orders not found!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }
            const response = new ResData(200, 'success', allData)
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else if (method === 'GET' && id && !section) {
            const allData = await orderRepo.read()
            const order = allData.find((o) => o.id === id)
            if (!order) {
                const response = new ResData(404, 'Order not found!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }
            const response = new ResData(200, 'success', order)
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else if (method === 'POST' && !id && !section) {
            const body = await bodyParser(req)

            const allUsers = await userRepo.read()
            const user = allUsers.find((u) => u.id === body.userId)
            if (!user) {
                const response = new ResData(404, 'User not found!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            const allProducts = await fruitRepo.read()
            const product = allProducts.find((u) => u.id === body.productId)
            if (!product) {
                const response = new ResData(404, 'Fruit not found!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            if (!body.quantity || typeof body.quantity !== 'number' || body.quantity <= 0) {
                const response = new ResData(400, 'Order quantity must be number and positive number!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            const newOrder = new OrderEntity(body.userId, body.productId, body.quantity)
            await orderRepo.writeNewData(newOrder)
            const response = new ResData(201, 'Created Order successfully!', newOrder)
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else if (method === 'PUT' && id && !section) {
            const body = await bodyParser(req)
            const allOrders = await orderRepo.read()
            const orderIndex = allOrders.findIndex((o) => o.id === id)
            if (orderIndex === -1) {
                const response = new ResData(404, 'Order not found!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            const allUsers = await userRepo.read()
            const user = allUsers.find((u) => u.id === body.userId)
            if (!user) {
                const response = new ResData(404, 'User not found!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            const allProducts = await fruitRepo.read()
            const product = allProducts.find((u) => u.id === body.productId)
            if (!product) {
                const response = new ResData(404, 'Fruit not found!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            if (!body.quantity || typeof body.quantity !== 'number' || body.quantity <= 0) {
                const response = new ResData(400, 'Order quantity must be number and positive number!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            allOrders[orderIndex].userId = body.userId;
            allOrders[orderIndex].productId = body.productId;
            allOrders[orderIndex].quantity = body.quantity;

            await orderRepo.writeNewData(allOrders)
            const response = new ResData(200, 'Update order!', allOrders[orderIndex])
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else if (method === 'DELETE' && id && !section) {
            const data = await orderRepo.read()
            const orderIndex = data.findIndex((o) => o.id === id)
            if (orderIndex === -1) {
                const response = new ResData(404, 'Order not found!')
                res.writeHead(response.statusCode)
                res.end(JSON.stringify(response))
                return
            }

            const deletedOrder = data.splice(orderIndex, 1)[0]
            await orderRepo.writeNewData(data)
            const response = new ResData(200, 'Deleted Order!', deletedOrder)
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        } else {
            const response = new ResData(404, 'Not found')
            res.writeHead(response.statusCode)
            res.end(JSON.stringify(response))
        }
    } else {
        const response = new ResData(404, 'Not found')
        res.writeHead(response.statusCode)
        res.end(JSON.stringify(response))
    }
}

http.createServer(handleRequest).listen(5555, () => {
    console.log("Server is running on http://localhost:5555");
})