'use strict';

/////////////////////////////////////////////////
/////////////////////////////////////////////////
// BANKIST APP

// Data
const account1 = {
  owner: 'Jonas Schmedtmann',
  movements: [200, 455.23, -306.5, 25000, -642.21, -133.9, 79.97, 1300],
  interestRate: 1.2, // %
  pin: 1111,

  movementsDates: [
    '2019-11-18T21:31:17.178Z',
    '2019-12-23T07:42:02.383Z',
    '2025-01-28T09:15:04.904Z',
    '2025-04-01T10:17:24.185Z',
    '2025-05-08T14:11:59.604Z',
    '2025-05-27T17:01:17.194Z',
    '2025-09-12T23:36:17.929Z',
    '2025-09-15T10:51:36.790Z',
  ],
  currency: 'EUR',
  locale: 'pt-PT', // de-DE
};

const account2 = {
  owner: 'Jessica Davis',
  movements: [5000, 3400, -150, -790, -3210, -1000, 8500, -30],
  interestRate: 1.5,
  pin: 2222,

  movementsDates: [
    '2019-11-01T13:15:33.035Z',
    '2019-11-30T09:48:16.867Z',
    '2019-12-25T06:04:23.907Z',
    '2025-01-25T14:18:46.235Z',
    '2025-02-05T16:33:06.386Z',
    '2025-04-10T14:43:26.374Z',
    '2025-06-25T18:49:59.371Z',
    '2025-07-26T12:01:20.894Z',
  ],
  currency: 'USD',
  locale: 'en-US',
};

const account3 = {
  owner: 'Steven Thomas Williams',
  movements: [200, -200, 340, -300, -20, 50, 400, -460],
  interestRate: 0.7,
  pin: 3333,
};

const account4 = {
  owner: 'Sarah Smith',
  movements: [430, 1000, 700, 50, 90],
  interestRate: 1,
  pin: 4444,
};

const accounts = [account1, account2, account3, account4];
const createUserNames = function (users) {
  // console.log(users)
  users.forEach(function (use) {
    use.userName = use.owner
      .toLowerCase()
      .split(' ')
      .map(name => name[0])
      .join('');
  });
};
createUserNames(accounts);

console.log(account1);

// Elements
const labelWelcome = document.querySelector('.welcome');
const labelDate = document.querySelector('.date');
const labelBalance = document.querySelector('.balance__value');
const labelSumIn = document.querySelector('.summary__value--in');
const labelSumOut = document.querySelector('.summary__value--out');
const labelSumInterest = document.querySelector('.summary__value--interest');
const labelTimer = document.querySelector('.timer');

const containerApp = document.querySelector('.app');
const containerMovements = document.querySelector('.movements');

const btnLogin = document.querySelector('.login__btn');
const btnTransfer = document.querySelector('.form__btn--transfer');
const btnLoan = document.querySelector('.form__btn--loan');
const btnClose = document.querySelector('.form__btn--close');
const btnSort = document.querySelector('.btn--sort');

const inputLoginUsername = document.querySelector('.login__input--user');
const inputLoginPin = document.querySelector('.login__input--pin');
const inputTransferTo = document.querySelector('.form__input--to');
const inputTransferAmount = document.querySelector('.form__input--amount');
const inputLoanAmount = document.querySelector('.form__input--loan-amount');
const inputCloseUsername = document.querySelector('.form__input--user');
const inputClosePin = document.querySelector('.form__input--pin');

const formatMovementsDate = function (date, locale) {
  const calcDaysPassed = (date1, date2) => {
    return Math.round(Math.abs((date2 - date1) / (1000 * 60 * 60 * 24)));
  };
  const daysPassed = calcDaysPassed(new Date(), date);

  if (daysPassed === 0) return 'Today';
  if (daysPassed === 1) return 'Yesterday';
  if (daysPassed <= 7) return `${daysPassed} days ago`;
  // else{
  //   const day = `${date.getDate()}`.padStart(2,0)
  //   const month = `${date.getMonth()}`.padStart(2,0)
  //   const year = `${date.getFullYear()}`
  //     return `${day}/${month}/${year}`
  // }

  return new Intl.DateTimeFormat(locale).format(date);
};

const formatCurrencySign = function (mon, locale, option) {
  return new Intl.NumberFormat(locale, option).format(mon);
};
const displayMovements = function (account, sort = false) {
  containerMovements.innerHTML = '';
  const movs = sort
    ? account.movements.slice().sort((a, b) => a - b)
    : account.movements;
  movs.forEach(function (mov, i) {
    const type = mov > 0 ? 'deposit' : 'withdrawal';
    const date = new Date(account.movementsDates[i]);
    const displayDate = formatMovementsDate(date, account.locale);
    const options = {
      style: 'currency',
      currency: account.currency,
    };
    const displayCurrency = formatCurrencySign(mov, account.locale, options);
    const html = `
          <div class="movements__row">
          <div class="movements__type movements__type--${type}">${
      i + 1
    } ${type}</div>
          <div class="movements__date">${displayDate}</div>
          <div class="movements__value">${displayCurrency}</div>
          </div>
          `;
    containerMovements.insertAdjacentHTML('afterbegin', html);
  });
};
const calcDisplayBalance = function (account) {
  const balance = account.movements.reduce((acc, mov, i) => acc + mov, 0);
  account.balance = balance;
  const options = {
    style: 'currency',
    currency: account.currency,
  };
  labelBalance.textContent = `${formatCurrencySign(
    balance.toFixed(2),
    account.locale,
    options
  )}`;
};
const calcTotalSummary = function (account) {
  const options = {
    style: 'currency',
    currency: account.currency,
  };

  const deposit = account.movements
    .filter(mov => mov > 0)
    .reduce((acc, mov, i) => acc + mov, 0);
  labelSumIn.textContent = `${formatCurrencySign(
    deposit.toFixed(2),
    account.locale,
    options
  )}`;

  const withdraw = account.movements
    .filter((mov, i, arr) => mov < 0)
    .reduce((acc, mov, i) => acc + mov, 0);
  labelSumOut.textContent = `${formatCurrencySign(
    Math.abs(withdraw).toFixed(2),
    account.locale,
    options
  )}`;

  const interest = account.movements
    .filter(mov => mov > 0)
    .map(mov => (mov * account.interestRate) / 100)
    .filter(int => int >= 1)
    .reduce((acc, mov) => acc + mov);
  labelSumInterest.textContent = `${formatCurrencySign(
    interest.toFixed(2),
    account.locale,
    options
  )}`;
};
// calcDisplayBalance(account1)
// calcTotalSummary(account1.movements)

// displayMovements(account1.movements);

const startLogOutTimer = function(){
  const tick = function() {
      const min = String(Math.trunc(time / 60)).padStart(2, 0);
      const sec = String(time % 60).padStart(2, 0);
      labelTimer.textContent = `${min}:${sec}`;
      if (time === 0) {
        clearInterval(timer)
        containerApp.style.opacity = 0
        labelWelcome.textContent = "Log in to get started"
      }
      time--;
      
    }
    let time = 600;
    tick()
 const timer =  setInterval(tick,1000)
 return timer
  }

let currentActive,timerFunc;
const updateUI = function (user) {
  calcDisplayBalance(user);
  calcTotalSummary(user);
  displayMovements(user);
};
btnLogin.addEventListener('click', function (e) {
  e.preventDefault();
  const userAccount = accounts.find(user => {
    /* 
    userAccount = accounts.find(user => user.userName === inputLoginUsername.value)
    if(userAccount?.pin === Number(inputLoginPin.value))
    
    */
    if (
      user.userName === inputLoginUsername.value &&
      user.pin === Number(inputLoginPin.value)
    ) {
      containerApp.style.opacity = '100';
      return user;
    }
  });
  
  currentActive = userAccount;
  const date = new Date();
  const options = {
    hour: 'numeric',
    minute: 'numeric',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  };
  if(timerFunc)
  clearInterval(timerFunc)
timerFunc = startLogOutTimer()
  labelDate.textContent = new Intl.DateTimeFormat(
    currentActive.locale,
    options
  ).format(date);
  // const day = `${date.getDate()}`.padStart(2,0)
  // const month = `${date.getMonth()}`.padStart(2,0)
  // const year = `${date.getFullYear()}`
  // const hour = `${date.getHours()}`.padStart(2,0)
  // const min = `${date.getMinutes()}`.padStart(2,0)


  labelWelcome.textContent = `Welcome, ${userAccount.owner.split(' ')[0]}`;
  updateUI(currentActive);
  inputLoginUsername.value = inputLoginPin.value = '';
  inputLoginPin.blur();
  console.log(currentActive);
});
btnTransfer.addEventListener('click', function (e) {
  e.preventDefault();
  const receiveAcct = accounts.find(
    account => account.userName === inputTransferTo.value
  );
  const amount = Number(inputTransferAmount.value);
  inputTransferTo.value = inputTransferAmount.value = '';
  inputTransferAmount.blur();

  if (
    amount > 0 &&
    receiveAcct &&
    currentActive.balance >= amount &&
    receiveAcct?.userName !== currentActive.userName
  ) {
    currentActive.movements.push(-amount);
    receiveAcct.movements.push(amount);
    currentActive.movementsDates.push(new Date().toISOString());
    receiveAcct.movementsDates.push(new Date().toISOString());

    console.log(currentActive);
    // console.log(userAccount)
  clearInterval(timerFunc)
timerFunc = startLogOutTimer()
    updateUI(currentActive);
  }
});

btnLoan.addEventListener('click', function (e) {
  e.preventDefault();
  setTimeout(function () {
    const loan = Math.floor(inputLoanAmount.value);
    if (loan > 0 && currentActive.movements.some(mov => mov >= loan / 10)) {
      currentActive.movements.push(loan);
      currentActive.movementsDates.push(new Date().toISOString());
      console.log(currentActive);
      updateUI(currentActive);
    }
    inputLoanAmount.value = '';

      if(timerFunc)
  clearInterval(timerFunc)
timerFunc = startLogOutTimer()
  },3000)
});

let sorted = false;
btnSort.addEventListener('click', function (e) {
  e.preventDefault();
  displayMovements(currentActive, !sorted);
  sorted = !sorted;
});

btnClose.addEventListener('click', function (e) {
  e.preventDefault();
  if (
    inputCloseUsername.value === currentActive.userName &&
    Number(inputClosePin.value) === currentActive.pin
  ) {
    const index = accounts.findIndex(
      acc => acc.userName === currentActive.userName
    );
    accounts.splice(index, 1);
    containerApp.style.opacity = 0;
    labelWelcome.textContent = 'Log in to get started';
  }
  inputCloseUsername.value = inputClosePin.value = '';
});

/////////////////////////////////////////////////
/////////////////////////////////////////////////
// LECTURES

// const currencies = new Map([
//   ['USD', 'United States dollar'],
//   ['EUR', 'Euro'],
//   ['GBP', 'Pound sterling'],
// ]);

const movements = [200, 450, -400, 3000, -650, -130, 70, 1300];

// /////////////////////////////////////////////////

// for (const [i,movement] of movements.entries()) {
//   if (movement > 0) {
//     console.log(`Movement ${i+1} : You deposited ${movement}`)
//   } else {
//     console.log(`Movement ${i+1} : You withdrew ${Math.abs(movement)}`)
//   }
// }

// console.log("---- FOREACH ----")

// movements.forEach(function (mov,i,arr) {
//   if (mov > 0) {
//     console.log(`Movement ${i + 1} : You deposited ${mov}`)
//     // console.log(arr)
//   } else {
//     console.log(`Movement ${i + 1} : You withdrew ${Math.abs(mov)}`)
//   }
// })

/*

Julia and Kate are doing a study on dogs. So each of them asked 5 dog owners
about their dog's age, and stored the data into an array (one array for each). For
now, they are just interested in knowing whether a dog is an adult or a puppy.
A dog is an adult if it is at least 3 years old, and it's a puppy if it's less than 3 years
old.
Your tasks:
Create a function 'checkDogs', which accepts 2 arrays of dog's ages
('dogsJulia' and 'dogsKate'), and does the following things:
1. Julia found out that the owners of the first and the last two dogs actually have
cats, not dogs! So create a shallow copy of Julia's array, and remove the cat
ages from that copied array (because it's a bad practice to mutate function
parameters)
2. Create an array with both Julia's (corrected) and Kate's data
3. For each remaining dog, log to the console whether it's an adult ("Dog number 1
is an adult, and is 5 years old") or a puppy ("Dog number 2 is still a puppy
🐶 ")
4. Run the function for both test datasets
Test data:
§ Data 1: Julia's data [3, 5, 2, 12, 7], Kate's data [4, 1, 15, 8, 3]
§ Data 2: Julia's data [9, 16, 6, 8, 3], Kate's data [10, 5, 6, 1, 4]



// */
// let dogsJulia = [3, 5, 2, 12, 7];
// let dogsKate = [4, 1, 15, 8, 3];
// let dogsJulia1 = [9, 16, 6, 8, 3];
// let dogsKate1 = [10, 5, 6, 1, 4];
// const checkDogs = function (julia, kate) {
//   julia = julia.slice(1, -2)
//   const allDogs = julia.concat(kate)
//   allDogs.forEach(function (dog, i) {
//     const type = dog >= 3 ? "Adult" : "Puppy";
//     console.log(`Dog number ${i + 1}
// is an ${type}, and is ${dog} years old`)
//   })
// }

// checkDogs(dogsJulia, dogsKate)
// console.log("-----Test Data 2------")
// checkDogs(dogsJulia1, dogsKate1)

// const usd = movements.map((mov) => mov * 1.1)
// console.log(usd)

// const movementUsd = movements.map((mov, i) => `Movement ${i + 1} : You ${mov > 0 ? "deposited" : "withdrew"} ${Math.abs(mov * 1.1)}`)
// console.log(movementUsd)

// const movementsWithdraw = movements.filter(mov => mov < 0)
// console.log(movementsWithdraw)

// const max = movements.reduce(function (acc, mov) {
//   // acc = mov
//   if (acc > mov) {
//     return acc
//   } else {
//     return acc = mov
//   }
// }, movements[0])
// console.log(max)
// let acc = 0;
// for (const [i, mov] of movements.entries()) {

//   acc += mov
//   console.log(acc)
// }

// /*
// Let's go back to Julia and Kate's study about dogs. This time, they want to convert
// dog ages to human ages and calculate the average age of the dogs in their study.
// Your tasks:
// Create a function 'calcAverageHumanAge', which accepts an arrays of dog's
// ages ('ages'), and does the following things in order:
// 1. Calculate the dog age in human years using the following formula: if the dog is
// <= 2 years old, humanAge = 2 * dogAge. If the dog is > 2 years old,
// humanAge = 16 + dogAge * 4 
// 2. Exclude all dogs that are less than 18 human years old (which is the same as
// keeping dogs that are at least 18 years old)
// 3. Calculate the average human age of all adult dogs (you should already know
// from other challenges how we calculate averages 😉)
// 4. Run the function for both test datasets
// Test data:
// § Data 1: [5, 2, 4, 1, 15, 8, 3]
// § Data 2: [16, 6, 10, 5, 6, 1, 4]

// */
// // const ages = [5, 2, 4, 1, 15, 8, 3]
// const calcAverageHumanAge = function(ages){
// const humanAge = ages.map(function (dogAge) {
//  if (dogAge <= 2) {
//    return dogAge * 2
//   }
//   else if (dogAge > 2) {
//     return 16 + dogAge * 4

//   }
// });
// console.log(humanAge)

// const filtredAges = humanAge.filter(function (dogAges, i) {
//   return dogAges >= 18
// });
// console.log(filtredAges)

// const averageAdultAge = filtredAges.reduce(function(acc,sum,i,arr) {
//    return acc + sum / arr.length
// },0);
// return averageAdultAge
// }

// console.log(calcAverageHumanAge([5, 2, 4, 1, 15, 8, 3]));
// calcAverageHumanAge([16, 6, 10, 5, 6, 1, 4]);

// const calcAverageHumanAgeChain = ages =>
//    ages.map(age => age <= 2? age * 2: 16 + age * 4)
//   .filter( dogAge => dogAge >= 18)
//   .reduce((acc,sum,i,arr) => acc + sum / arr.length,0);

//  console.log(calcAverageHumanAgeChain([16, 6, 10, 5, 6, 1, 4]));

//  for (const mov of accounts) {
//   if (mov.owner === "Jessica Davis") {
//     console.log(mov)
//   }
//  }

const flatArr = accounts
  .map(acc => acc.movements)
  .flat()
  .reduce((acc, mov) => acc + mov);
const flatMapArr = accounts
  .flatMap(acc => acc.movements)
  .reduce((acc, mov) => acc + mov);
console.log(flatArr);
console.log(flatMapArr);

const arr = new Array();
const random = Array.from({ length: 100 }, () =>
  Math.trunc(Math.random() * 100 + 1)
);
console.log(random);
const movementUI = Array.from(document.querySelectorAll('.movements__value'));
console.log(movementUI);

const filter = accounts
  .flatMap(mov => mov.movements)
  .reduce((sums, cur) => {
    cur > 0 ? sums.push(cur) : cur;
    return sums;
  }, []);
console.log(filter);

/*
Coding Challenge #4
Julia and Kate are still studying dogs, and this time they are studying if dogs are
eating too much or too little.
Eating too much means the dog's current food portion is larger than the
recommended portion, and eating too little is the opposite.
Eating an okay amount means the dog's current food portion is within a range 10%
above and 10% below the recommended portion (see hint).
Your tasks:
1. Loop over the 'dogs' array containing dog objects, and for each dog, calculate
the recommended food portion and add it to the object as a new property. Do
not create a new array, simply loop over the array. Forumla:
recommendedFood = weight ** 0.75 * 28. (The result is in grams of
food, and the weight needs to be in kg)
2. Find Sarah's dog and log to the console whether it's eating too much or too
little. Hint: Some dogs have multiple owners, so you first need to find Sarah in
the owners array, and so this one is a bit tricky (on purpose) 🤓
3. Create an array containing all owners of dogs who eat too much
('ownersEatTooMuch') and an array with all owners of dogs who eat too little
('ownersEatTooLittle').
4. Log a string to the console for each array created in 3., like this: "Matilda and
Alice and Bob's dogs eat too much!" and "Sarah and John and Michael's dogs eat
too little!"
5. Log to the console whether there is any dog eating exactly the amount of food
that is recommended (just true or false)
6. Log to the console whether there is any dog eating an okay amount of food
(just true or false)
7. Create an array containing the dogs that are eating an okay amount of food (try
to reuse the condition used in 6.)
8. Create a shallow copy of the 'dogs' array and sort it by recommended food
portion in an ascending order (keep in mind that the portions are inside the
array's objects 😉)
Hints:
§ Use many different tools to solve these challenges, you can use the summary
lecture to choose between them 😉
§ Being within a range 10% above and below the recommended portion means:
current > (recommended * 0.90) && current < (recommended *
1.10). Basically, the current portion should be between 90% and 110% of the
recommended portion.
Test data:
GOOD LUCK 😀

*/
const dogs = [
  { weight: 22, curFood: 250, owners: ['Alice', 'Bob'] },
  { weight: 8, curFood: 200, owners: ['Matilda'] },
  { weight: 13, curFood: 275, owners: ['Sarah', 'John'] },
  { weight: 32, curFood: 340, owners: ['Michael'] },
];
// dogs[0].recommendedFood = 250

dogs.forEach(
  dog => (dog.recommendedFood = Math.trunc(dog.weight ** 0.75 * 28))
);

const sarahDog = dogs.findIndex(dog => dog.owners.includes('Sarah'));
console.log(dogs);
console.log(sarahDog);

const eatingTooMuch = function (index) {
  dogs[index].recommendedFood;

  if (dogs[index].curFood > dogs[index].recommendedFood) {
    return `Eating too much`;
  } else {
    return `Eating too little`;
  }
};
console.log(eatingTooMuch(sarahDog));

const ownersEatTooMuch = dogs.filter(dog => {
  if (dog.curFood > dog.recommendedFood) return dog;
});
const ownersEatTooLittle = dogs.filter(dog => {
  if (dog.curFood < dog.recommendedFood) return dog;
});
const eatTooMuchArr = [];
ownersEatTooMuch.forEach(own => eatTooMuchArr.push(...own.owners));
console.log;
const eatTooLittleArr = [];
ownersEatTooLittle.forEach(own => eatTooLittleArr.push(...own.owners));
const FinalStr = function (arr) {
  const str =
    arr === eatTooMuchArr ? "'s dogs eat too much!" : "'s dogs eat too little!";
  return arr.join(' and ') + str;
};
console.log(FinalStr(eatTooMuchArr));
console.log(FinalStr(eatTooLittleArr));

const exactly = dogs.some(dog => dog.curFood === dog.recommendedFood);
const okay = dogs.some(
  dog =>
    dog.curFood > dog.recommendedFood * 0.9 &&
    dog.curFood < dog.recommendedFood * 1.1
);
console.log(exactly);
console.log(okay);

console.log(
  dogs.map(dog => dog).sort((a, b) => a.recommendedFood - b.recommendedFood)
);
const randomInt = function (min, max) {
  return Math.floor(Math.random() * (max - min) + 1) + min;
};

console.log(randomInt(-3, 5));

labelBalance.addEventListener('click', function () {
  [...document.querySelectorAll('.movements__row')].forEach(function (row, i) {
    if (i % 2 === 0) {
      row.style.backgroundColor = 'blue';
      console.log(i);
      console.log(row);
    }
  });
});

//SetInterval

// setInterval(function () {
//   const now = new Date();
//   const clock = new Intl.DateTimeFormat(navigator.locale,{hour:"numeric",minute:"numeric",second:"numeric"}).format(now)
//   console.log(clock)
// },1000)
