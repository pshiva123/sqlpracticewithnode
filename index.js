// first using query already inserted data in db
// let getRandomUser = () => {
//     return [faker.string.uuid(),faker.internet.username(),
//         faker.internet.email(),faker.internet.password()];
// };
const express=require('express');
const app=express();
const port =8080;

const { faker } = require('@faker-js/faker');
const mysql=require("mysql2");

const path=require("path");
app.set('views',path.join(__dirname,'views'));
app.set('view-engine','ejs');

//patch purpose
let methodoverride=require('method-override');
app.use(methodoverride('_method'));
app.use(express.urlencoded({ extended: true }));



const pool=mysql.createPool({ host:'localhost',user:"root",database:"temp",password:'shiva@2003',
    waitForConnnections:true, connectionLimit:10,queueLimit:0
});

//checking of port working
app.listen(port,()=>{
    console.log("listening to port");
});
//home route for displaying no of users
app.get("/",(req,res)=>{
    let q='select count(*) as total_users from user';
    try{
    pool.query(q,(err,results)=>{
        if (err) throw err;
        let count=results[0].total_users
        res.render("home.ejs",{count});
    });
    }
    catch(err){
        console.log(err);
    }
});

// /user route to show total users with their name,email,id

app.get("/users",(req,res)=>{
    let q='select * from user';
    try{
    pool.query(q,(err,results)=>{
        if (err) throw err;
        let data=results
        //console.log(data);
        res.render('users.ejs', {data});
    });
    }
    catch(err){
        console.log(err);
    }
});

// edit user name based upon id if correct password is entered
//so to do this where have to add edit button or anchor tag while displaying users data in users.ejs
// lets use anchor tag which takes href=/users/:id/edit and says Edit 
//after adding we can see output in /users
//now we have provide form to edit . one should enter correct password
//below are the two steps to follow to update
//step1 we provide FORM by clicking on edit ,user should enter newusername,password
app.get("/users/:id/edit",(req,res)=>{
    let {id}=req.params
    let q='select * from user where id like ?';
    try{
    pool.query(q,id,(err,result)=>{
        let data=result[0];
        console.log(data);
        res.render('edit.ejs',{data});

    });
   }
   catch(err){
    res.send(err);
   }
});
//setp2 on submit the FORM the post method gets converted to patch bcs of method overide 
//we check does user entered correct password .if yes
//we write update query that updates in database
//after that we directed to /users where one can see the updated username with all users data
app.patch('/users/:id/edit', (req, res) => {
    const { username: newUsername, password } = req.body;
    const { id } = req.params;

    const qCheckPassword = 'SELECT password FROM user WHERE id = ?';
    const qUpdateUsername = 'UPDATE user SET username = ? WHERE id = ?';

    pool.query(qCheckPassword, [id], (err, result) => {
        if (err) {
            console.error("Error checking password:", err);
            return res.status(500).send("Database error");
        }

        if (result.length > 0 && result[0].password === password) {
            pool.query(qUpdateUsername, [newUsername, id], (err2, result2) => {
                if (err2) {
                    console.error("Error updating username:", err2);
                    return res.status(500).send("Update failed");
                }
                res.redirect('/users');
            });
        } else {
            res.send("Entered wrong password");
        }
    });
});


