document.addEventListener('DOMContentLoaded', function () {
    var firebaseConfig = {
        apiKey: "AIzaSyCGImRuoPDOJPrDfEaCSAk2wXZkEqJ1HJE",
        authDomain: "canteen-ordering-5490e.firebaseapp.com",
        databaseURL: "https://canteen-ordering-5490e-default-rtdb.firebaseio.com",
        projectId: "canteen-ordering-5490e",
        storageBucket: "canteen-ordering-5490e.appspot.com",
        messagingSenderId: "51184200464",
        appId: "1:51184200464:web:60a087a9b2aa71bf439395",
        measurementId: "G-E5JKB35PMH"
    };
  
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }

    const auth = firebase.auth();
    const database = firebase.database();
    var intervalId;

    function update(user) {
        const userId = user.uid;
        const ordersRef = database.ref(`customers/${userId}/orders`);
        const tableBody = document.querySelector('tbody');
    
        ordersRef.on('value', (snapshot) => {
          const orders = snapshot.val();
    
          if (orders) {
            const existingRows = new Set();
    
            Object.keys(orders).reverse().forEach((orderId) => {
              const orderDetailsRef = database.ref(`orders/${orderId}`);
    
              orderDetailsRef.once('value', (orderSnapshot) => {
                const orderDetails = orderSnapshot.val();
    
                if (orderDetails) {
                  const existingRow = tableBody.querySelector(`tr[data-order-id="${orderId}"]`);
                  existingRows.add(orderId);
    
                  const hasChanges = !existingRow || (
                    orderDetails.order_time !== existingRow.cells[1].textContent ||
                    new Date(orderDetails.order_date).toLocaleString() !== existingRow.cells[2].textContent ||
                    `₱${orderDetails.order_tprice}` !== existingRow.cells[3].textContent ||
                    orderDetails.status !== existingRow.cells[4].textContent
                  );
    
                  if (hasChanges) {
                    const newRow = document.createElement('tr');
                    newRow.dataset.orderId = orderId;
                    newRow.innerHTML = `
                        <th scope="row"><a href="#" class="order-link" data-order-id="${orderId}">#${orderId}</a></th>
                        <td>${orderDetails.order_time}</td>
                        <td>${new Date(orderDetails.order_date).toLocaleString()}</td>
                        <td>₱${orderDetails.order_tprice}</td>
                        <td><span class="badge bg-${getStatusBadgeColor(orderDetails.status)}">${orderDetails.status}</span></td>
                    `;
    
                    tableBody.appendChild(newRow);
    
                    if (existingRow) {
                      existingRow.remove();
                    }
                  }
                }
              });
            });
    
            Array.from(tableBody.children).forEach((row) => {
              const orderId = row.dataset.orderId;
              if (!existingRows.has(orderId)) {
                row.remove();
              }
            });
          }
        });
      }
    
      function getStatusBadgeColor(status) {
        switch (status) {
          case 'Pending':
            return 'warning';
          case 'Ready':
            return 'success';
          case 'Rejected':
            return 'danger';
          default:
            return 'primary';
        }
      }

    document.addEventListener('click', function (event) {
    const orderLink = event.target.closest('.order-link');
    if (orderLink) {
        event.preventDefault();
        const orderId = orderLink.getAttribute('data-order-id');
        displayOrderReviewModal(orderId);
    }
    });
    
    function displayOrderReviewModal(orderId) {
        const existingModal = document.getElementById('largeModal');
        if (existingModal) {
            existingModal.remove();
        }
    
        const modalHtml = `
            <div class="modal fade" id="largeModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Order Review | #${orderId}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body" id="orderReviewContent-${orderId}">
                            <!-- Loading content... -->
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        const orderReviewContent = document.getElementById(`orderReviewContent-${orderId}`);
        fetchOrderDetails(orderId, orderReviewContent);
        const largeModal = new bootstrap.Modal(document.getElementById('largeModal'));
        largeModal._element.addEventListener('hidden.bs.modal', function () {
            const existingModal = document.getElementById('largeModal');
            if (existingModal) {
                existingModal.remove();
            }
        });
    
        largeModal.show();
    }
    
    function fetchOrderDetails(orderId, targetElement) {
        const orderDetailsRef = database.ref(`orders/${orderId}`);
        orderDetailsRef.once('value', (orderSnapshot) => {
            const orderDetails = orderSnapshot.val();
    
            if (orderDetails) {
                targetElement.innerHTML = `
                    <h5>Items:</h5>
                    <ul class="order-items-list"> <!-- Added a class for styling -->
                        ${orderDetails.items.map(item => `
                            <li class="order-item">
                                <div class="item-details">
                                    <span class="item-quantity">${item.product_quantity}x</span>
                                    <span class="item-name">${item.product_name}</span>
                                    <span class="item-price">₱${item.product_price}</span>
                                </div>
                                <span class="item-total float-end">₱${item.product_tprice}</span>
                            </li>
                        `).join('')}
                    </ul>
                    <hr class="item-separator border-dark">
                    <p class="total-price font-weight-bold"><strong>Total Price:</strong> <span class="float-end">₱${orderDetails.order_tprice}</span></p>
                    <p>Order Time: <span class="float-end">${orderDetails.order_time}</span></p>
                    <p>Order Date: <span class="float-end">${new Date(orderDetails.order_date).toLocaleString()}</span></p>
                    <p>Status: <span class="float-end">${orderDetails.status}</span></p>
                `;
                targetElement.classList.add('order-details-container');
                const itemsList = targetElement.querySelector('.order-items-list');
                itemsList.classList.add('list-group');
                const itemElements = itemsList.querySelectorAll('.order-item');
                itemElements.forEach(itemElement => {
                    itemElement.classList.add('list-group-item', 'd-flex', 'justify-content-between', 'align-items-center', 'py-2');
                    const itemDetails = itemElement.querySelector('.item-details');
                    itemDetails.classList.add('flex-grow-1', 'ms-3');
                    const itemTotal = itemElement.querySelector('.item-total');
                    itemTotal.classList.add('badge', 'bg-primary', 'rounded-pill');
                });
                const separator = targetElement.querySelector('.item-separator');
                separator.classList.add('my-2');
            }
        });
    }    
    
    auth.onAuthStateChanged(function (user) {
        if (user) {
          update(user);
          intervalId = setInterval(function () {
            update(user);
          }, 10000);
        } else {
          clearInterval(intervalId);
          window.location.href = '../index.html';
        }
      });
});