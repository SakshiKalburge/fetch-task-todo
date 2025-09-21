 const cl = console.log;
const Todocontainer = document.getElementById('Todocontainer')
const todoForm = document.getElementById('todoForm')
const todoItem = document.getElementById('todoItem')
const todosubmitBtn = document.getElementById('todosubmitBtn')
const todoupdateBtn = document.getElementById('todoupdateBtn')

let BASE_URL = 'https://async-await-fetch-default-rtdb.asia-southeast1.firebasedatabase.app'
let POST_URL = `${BASE_URL}/Todos.json`

const snackBar = (msg, icon)=>{
    Swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
    })
}

const TodosArr = (data) => {
    let todosArr = []
    for (const key in data) {
        data[key].id = key
        todosArr.push(data[key])
    }
    return todosArr
}


const templating = (arr) => {
    let result = '';
    arr.forEach(ele => {
        result += `<li class="list-group-item d-flex justify-content-between align-items-center" id="${ele.id}">
                        <strong>${ele.todoItem}</strong>
                        <div>
                            <i onclick="onEdit(this)" class="fa-solid fa-pen-to-square text-success fa-2x" role="button"></i>
                            <i onclick="onRemove(this)" class="fa-solid fa-trash text-danger fa-2x" role="button"></i>
                        </div>
                    </li>`
    })
    Todocontainer.innerHTML = result;
}


const makeApicall = (apiurl, methodName, msgbody = null) => {
    let config_obj = {
        method: methodName,
        headers: {
            "content-type": 'application/json',
            Auth: 'JWT Token from localstorage!!!'
        }
    }
    if (msgbody) {
        config_obj.body = JSON.stringify(msgbody)
    }

    return fetch(apiurl, config_obj).then(res => {
        if (!res.ok) {
            throw new Error('Network Error')
        }
        return res.json()
    })
}


makeApicall(POST_URL, 'GET')
    .then(data => {
        cl(data)
        let todosArr = TodosArr(data)
        templating(todosArr)
    })


const ontodoAdd = (eve) => {
    eve.preventDefault()

    let Todo_Obj = {
        todoItem: todoItem.value
    }
    cl(Todo_Obj)
    todoForm.reset()

    makeApicall(POST_URL, 'POST', Todo_Obj)
        .then(res => {
            cl(res)
            let li = document.createElement('li')
            li.className = 'list-group-item d-flex justify-content-between align-items-center'
            li.id = res.name 
            li.innerHTML = `<strong>${Todo_Obj.todoItem}</strong>
                            <div>
                                <i onclick="onEdit(this)" class="fa-solid fa-pen-to-square text-success fa-2x" role="button"></i>
                                <i onclick="onRemove(this)" class="fa-solid fa-trash text-danger fa-2x" role="button"></i>
                            </div>`
            Todocontainer.prepend(li)
            snackBar('The Post is created succesfully!!!', 'success')
            
        })
}



const onEdit = (ele) =>{
    let EDIT_ID = ele.closest('li').id
    localStorage.setItem('EDIT_ID', EDIT_ID)
    let EDIT_URL = `${BASE_URL}/Todos/${EDIT_ID}.json`
    makeApicall(EDIT_URL, 'GET', null)
    .then(res =>{
    cl(res)
        todoItem.value = res.todoItem
    })
    todosubmitBtn.classList.add('d-none')
    todoupdateBtn.classList.remove('d-none')
    
}
const onUpdate = () => {
    let EDIT_ID = localStorage.getItem('EDIT_ID')
    

    let EDIT_URL = `${BASE_URL}/Todos/${EDIT_ID}.json`
    let updatedObj = {
        todoItem: todoItem.value
    }

    makeApicall(EDIT_URL, 'PATCH', updatedObj)
        .then(res => {
            let li = document.getElementById(EDIT_ID)
           
            li.querySelector('strong').innerHTML = updatedObj.todoItem
           
            todoForm.reset()
            todosubmitBtn.classList.remove('d-none')
            todoupdateBtn.classList.add('d-none')
            localStorage.getItem('EDIT_ID')
        })
}


const onRemove = (ele) => {

    Swal.fire({
  title: "Do you want to remove the post?",
  
  showCancelButton: true,
  confirmButtonText: "Yes, delete it",
  
}).then((result) => {
  
  if (result.isConfirmed) {
   let REMOVE_ID = ele.closest('li').id
    let REMOVE_URL = `${BASE_URL}/Todos/${REMOVE_ID}.json`

    makeApicall(REMOVE_URL, 'DELETE')
        .then(res => {
            ele.closest('li').remove()
        })
        snackBar('The post is removed successfully!!!', 'success')
  }
});
    
}

todoForm.addEventListener('submit', ontodoAdd)
todoupdateBtn.addEventListener('click', onUpdate)








        





















