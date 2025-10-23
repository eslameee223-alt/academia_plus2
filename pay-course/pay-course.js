function openPayment(courseName, price) {
    const modal = document.getElementById("paymentModal");
    const nameField = document.getElementById("courseName");
    const priceField = document.getElementById("coursePrice");
  
    if (modal && nameField && priceField) {
      modal.style.display = "flex";
      nameField.textContent =(" الكورس:" +courseName);
      priceField.textContent =(" السعر:" +price +"EGP");
    }
  }
  
  function closePayment() {
    const modal = document.getElementById("paymentModal");
    if (modal) {
      modal.style.display = "none";
    }
  }
  
  function confirmPayment() {
    alert("✅ تم الدفع بنجاح! شكراً لاستخدامك Academy Pay 💙");
    closePayment();
  }
  
  // إغلاق النافذة لو المستخدم ضغط براها
  window.onclick = function (event) {
    const modal = document.getElementById("paymentModal");
    if (event.target === modal) {
      modal.style.display = "none";
    }
  };