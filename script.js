// المتغيرات العامة
let cart = []; // سلة المشتريات
let invoiceCount = 1; // عداد الفواتير (وهمي)

// 1. التنقل بين التبويبات
function openTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    
    document.getElementById(tabName).classList.add('active');
    // البحث عن الزر المطابق وتفعيله
    const btns = document.querySelectorAll('.nav-btn');
    if(tabName === 'dashboard') btns[0].classList.add('active');
    if(tabName === 'inventory') btns[1].classList.add('active');
    if(tabName === 'sales') btns[2].classList.add('active');
    if(tabName === 'reports') btns[3].classList.add('active');
}

// 2. تحديث السعر عند اختيار صنف
document.getElementById('itemSelect').addEventListener('change', function() {
    const option = this.options[this.selectedIndex];
    const price = option.getAttribute('data-price');
    document.getElementById('priceDisplay').value = price || 0;
});

// 3. إضافة صنف للسلة
function addToCart() {
    const itemSelect = document.getElementById('itemSelect');
    const itemName = itemSelect.options[itemSelect.selectedIndex].text;
    const price = parseFloat(document.getElementById('priceDisplay').value);
    const qty = parseInt(document.getElementById('qty').value);

    // التحقق
    if(itemSelect.value === "" || qty < 1) {
        showToast("الرجاء اختيار صنف وكمية صحيحة", "error");
        return;
    }

    // إضافة للكائن
    const item = {
        name: itemName,
        price: price,
        qty: qty,
        total: price * qty
    };

    cart.push(item);
    renderCart();
    showToast("تمت إضافة الصنف بنجاح", "success");
}

// 4. رسم الجدول
function renderCart() {
    const tbody = document.getElementById('cartTableBody');
    tbody.innerHTML = '';
    let grandTotal = 0;

    cart.forEach((item, index) => {
        grandTotal += item.total;
        const row = `
            <tr>
                <td>${item.name}</td>
                <td>${item.qty}</td>
                <td>${item.price.toLocaleString()}</td>
                <td>${item.total.toLocaleString()}</td>
                <td><button onclick="removeFromCart(${index})" style="background:none;border:none;color:red;cursor:pointer;"><i class="fas fa-trash"></i></button></td>
            </tr>
        `;
        tbody.innerHTML += row;
    });

    document.getElementById('grandTotal').innerText = grandTotal.toLocaleString();
}

// 5. حذف من السلة
function removeFromCart(index) {
    cart.splice(index, 1);
    renderCart();
}

// 6. إرسال للواتساب (مطور)
function sendInvoiceWhatsApp() {
    const clientName = document.getElementById('clientName').value;
    const clientPhone = document.getElementById('clientPhone').value;
    const grandTotal = document.getElementById('grandTotal').innerText;

    if(cart.length === 0 || !clientName || !clientPhone) {
        showToast("أكمل بيانات العميل وأضف أصنافاً أولاً!", "error");
        return;
    }

    let itemsList = "";
    cart.forEach(item => {
        itemsList += `▪️ ${item.name} (عدد ${item.qty}) - ${item.total.toLocaleString()} د.ع%0a`;
    });

    const message = `*فاتورة مبيعات - ${document.getElementById('invNum').innerText}*%0a`
        + `العميل: ${clientName}%0a`
        + `------------------------------%0a`
        + itemsList
        + `------------------------------%0a`
        + `*المجموع الكلي: ${grandTotal} د.ع*%0a`
        + `شكراً لزيارتكم.`;

    const cleanPhone = clientPhone.replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
}

// 7. طباعة الفاتورة
function printInvoice() {
    if(cart.length === 0) {
        showToast("لا توجد بيانات للطباعة", "error");
        return;
    }

    // تجهيز محتوى الطباعة
    const printContent = document.getElementById('printContent');
    let tableHTML = `
        <h3>العميل: ${document.getElementById('clientName').value}</h3>
        <table border="1" width="100%" cellpadding="5">
            <thead><tr><th>الصنف</th><th>العدد</th><th>السعر</th><th>الاجمالي</th></tr></thead>
            <tbody>
    `;
    
    cart.forEach(item => {
        tableHTML += `<tr><td>${item.name}</td><td>${item.qty}</td><td>${item.price}</td><td>${item.total}</td></tr>`;
    });

    tableHTML += `</tbody></table>
        <h3 style="text-align:left; margin-top:20px;">الإجمالي: ${document.getElementById('grandTotal').innerText} دينار</h3>
    `;

    printContent.innerHTML = tableHTML;
    document.getElementById('printDate').innerText = new Date().toLocaleString('ar-IQ');
    
    window.print();
}

// 8. مسح الفاتورة (جديد)
function resetInvoice() {
    cart = [];
    renderCart();
    document.getElementById('clientName').value = '';
    document.getElementById('clientPhone').value = '';
    invoiceCount++;
    document.getElementById('invNum').innerText = 'INV-00' + invoiceCount;
    showToast("تم فتح فاتورة جديدة", "success");
}

// 9. دالة الإشعارات (Toast)
function showToast(msg, type) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.style.borderRight = type === 'error' ? '5px solid #e74c3c' : '5px solid #2ecc71';
    toast.innerText = msg;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}
