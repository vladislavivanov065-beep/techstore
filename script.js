let count = 0;
let total = 0;

const MERCHANT_ID = 105207;
const SECRET_KEY = "vardKxi76GAFI+kTR3FaPU5nCM0mFtnIcIUAqwv6TNo=";

async function hmacMd5(message, secret) {
    return CryptoJS.HmacMD5(message, secret).toString(CryptoJS.enc.Hex);
}

function signData(data, secret) {
    const copy = { ...data };
    delete copy.sign;

    const str = Object.keys(copy)
        .sort()
        .map(key => copy[key])
        .join(":");

    return CryptoJS.HmacMD5(str, secret)
        .toString(CryptoJS.enc.Hex)
        .toLowerCase();
}

function addToCart(name, price) {
    count++;
    total += price;

    document.getElementById("count").innerText = count;
    document.getElementById("total").innerText = total;
}

async function pay() {
    if (count === 0) {
        alert("Корзина пуста!");
        return;
    }

    const order = {
        merchantid: MERCHANT_ID,
        amount: String(total),
        number: String(Date.now()),
        description: "TechStore order",
        currency: "USD"
    };

    order.sign = signData(order, SECRET_KEY);

    try {
        const response = await fetch(
            "https://api.capitalist.net/merchant/payGate/createorder",
            {
                method: "POST",
                headers: {
                    "Accept": "application/json",
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(order)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || data.error || "Ошибка API");
        }

        console.log(data);
        alert("Заказ создан успешно");

        count = 0;
        total = 0;

        document.getElementById("count").innerText = 0;
        document.getElementById("total").innerText = 0;

    } catch (error) {
        console.error(error);
        alert("Ошибка: " + error.message);
    }
}