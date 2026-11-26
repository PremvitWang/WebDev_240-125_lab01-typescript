type Category = 'Peripheral' | 'Storage' | 'Display'

interface Product {
    id : number ;
    name : string ;
    category : Category ;
    price : number ;
    stock : number ;
    isActive : boolean ;
    warrantyMonths? : number ;
}

interface OrderItem {
    productId : number ;
    quantity : number ;
}

const mockProducts : Product[] = [
    { id: 1 , name: "Mouse", category: "Peripheral", price: 25, stock: 100, isActive: true, warrantyMonths: 12 },
    { id: 2 , name: "Keyboard", category: "Peripheral", price: 45, stock: 50, isActive: true },
    { id: 3 , name: "Monitor", category: "Display", price: 199, stock: 25, isActive: false},
    { id: 4 , name: "External Hard Drive", category: "Storage", price: 89, stock: 75, isActive: true, warrantyMonths: 12 },
    { id: 5 , name: "USB Flash Drive", category: "Storage", price: 19, stock: 200, isActive: true },
    { id: 6 , name: "Webcam", category: "Peripheral", price: 59, stock: 30, isActive: false},
    { id: 7 , name: "Graphics Tablet", category: "Peripheral", price: 149, stock: 15, isActive: true, warrantyMonths: 24 },
    { id: 8 , name: "Projector", category: "Display", price: 499, stock: 10, isActive: true, warrantyMonths: 36 },
];

function getAvailableProducts(products: Product[]) : Product[]{
    return  products.filter((p) => p.isActive && p.stock > 0); 
}


function applyDiscountByCategory(
    products: Product[], 
    category: Category, 
    discountPercentage: number): Product[] {
  if (discountPercentage < 0 || discountPercentage > 100) {
    console.log(` ส่วงนลด ${discountPercentage}% ไม่ถูกต้อง ต้องอยู่ระหว่าง 0 ถึง 100`);
    return products;

  }
  
  return products.map((p) => {
    if (p.category === category){
        const discountAmount = (p.price * discountPercentage) / 100;
        return { ...p , price: p.price - discountAmount }; 
    }
    return p;
  });
}

function calculateInventoryValue (products: Product[]): number {
    return products.reduce((total,p) => total + p.price * p.stock , 0)
}

function summarizeInventoryByCategory(products: Product[]): Record<string, number> {
  const emptyBasket: Record<string, number> = {};

  return products.reduce((basket, p) => {
    const itemValue = p.price * p.stock;
    const currentTotal = basket[p.category];

    if(currentTotal === undefined){
        basket[p.category] = itemValue;
    }else {
        basket[p.category] = currentTotal + itemValue ; 
    }

    return basket;
    }, emptyBasket);
}



function runStep2Check() {
    console.log("\n==== 1. สินขาที่พร้อมขาย  ===");
    console.log(getAvailableProducts(mockProducts).map((p) => p.name));

    console.log("\n==== 2. ลดรราคาหมวด Display 20%  ===");
    const discounted = applyDiscountByCategory(mockProducts , "Display" , 20);
    console.log(discounted.filter ((p) => p.category === 'Display').map((p) => `${p.price}`));
    console.log("ราคาต้นฉบับ (ต้องไม่เปลี่ยน): " , mockProducts.filter((p) => p.category === "Display").map((p) => `${p.name}: ${p.price}` ));

    console.log("\n==== 3. ส่วนลดที่ผิดปกติ  ===");
    applyDiscountByCategory(mockProducts, "Display" , -10);
    applyDiscountByCategory(mockProducts, "Display", 150)

    console.log("\n ==== 4. มูลค่า stock รวม ===");
    const totalValue = calculateInventoryValue(mockProducts);
    console.log(totalValue)
    
    console.log("\n ==== 5. มูลค่าแยกตามหมวดหมู่ ===");
    const byCatrgory = summarizeInventoryByCategory(mockProducts);
    console.log(byCatrgory);

    const sumOfCategories = Object.values(byCatrgory).reduce((sum , v) => sum + v , 0 );
    console.log("ผลรวมทุกหมวดหมู่ =", sumOfCategories , "| ตรงกับข้อ 4 ไหม?" , sumOfCategories === totalValue);
}



function fetchProductById(id: number) : Promise<Product>{
    return new Promise((resolve , reject) =>{
        setTimeout(() => {
            const found = mockProducts.find((p) => p.id === id);
            found ? resolve(found) : reject(new Error (`ไม่พบสินค้า ID ${id} ในระบบ`));
        }, 1000);
    });
}

async function processCustomerOrder(items: OrderItem[]) {
  let grandTotal = 0;
  const successLines: string[] = [];
  const failedLines: string[] = [];

    for (const item of items) {
        try {
            if (!Number.isInteger(item.quantity) || item.quantity <= 0 ) throw new Error(`สินค้า ID ${item.productId}: จำนวน(${item.quantity}) ต้องเป็นจำนวนเต็มบวก`);
            const product = await fetchProductById(item.productId);
            if (!product.isActive) throw new Error(`${product.name}: เลิกจำหน่ายแล้ว`);
            if (product.stock < item.quantity) throw new Error(`${product.name} stock ไม่พอ(เหลือ ${product.stock} แต่สั่ง ${item.quantity})`);
            const subTotal = product.price * item.quantity;
            grandTotal = grandTotal + subTotal;
            successLines.push(`[สำเร็จ] ${product.name} x ${item.quantity} = ${subTotal} บาท`);
        } catch (err){
            const message = err instanceof Error ? err.message : String(err);
            failedLines.push(`[ข้าม] ${message}`)
        }
    }

    console.log('==ใบเสร็จ==');
    if (successLines.length > 0){
        successLines.forEach((line) => console.log(line));
    }else {
        console.log("  (ไม่มีรายการที่สำเร็จ)");
    }
    console.log(`ยอดรวม : ${grandTotal} บาท`);
    if(failedLines.length > 0 ) {
        console.log("==รายการที่ถูกข้าม==");
        failedLines.forEach((line) => console.log(line));
    }
    console.log("=======================")
}

async function runStep3Check(){
    console.log("\n## ออร์เดอร์ 1: ปกติ สำเร็จทุกรายการ");
    await processCustomerOrder([
        {productId: 1 , quantity: 2},
        {productId: 4, quantity: 1},
    ]);

    console.log("\n### ออเดอร์ 2: มี productId ที่ไม่มีจริง");
    await processCustomerOrder([
        {productId: 1 , quantity: 1},
        {productId: 99, quantity: 1},
    ]);

    console.log("\n### ออเดอร์ 3: สั่งเกิน / สินค้าเลิกขาย");
    await processCustomerOrder([
        {productId: 8 , quantity: 20},
        {productId: 3, quantity: 1},
    ]);

     console.log("\n### ออเดอร์ 4: quantity เป็น 0 / ติดลบ / ทศนิยม");
    await processCustomerOrder([
        {productId: 1 , quantity: 0},
        {productId: 1, quantity: -3},
        {productId: 1, quantity: 1.5},
    ]);
}

async function main(){
    runStep2Check();
    await runStep3Check();
}

main();


