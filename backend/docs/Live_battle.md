# Live Battle in Reel boost

## 🌟 Start Battle

### 🙋🏻 Main Host :-

- Main host will start a normal live as per current flow which is working well
- To start Battle in Live only one or maximum two total host required if the total host is more than 2 than do not allow to start the battle
   ## To start Battle (Basically conversion from live to battle)
  - Event to emmit :- `start_battle`
    - Payload to pass :-
      - `live_id`
      - `user_id`

### 🙋🏻 Opponent :-

- Opponent will be got a notification if he is not a live host
- litsen event `battle_invitation`
  - On this event you will recive the the inviation data to accept or reject battle

### 🙋🏻 Viewer :-

- Vewers have to litsen event `start_battle` to get to know that this live is converted to battle 

***

## 🌟 Accept/Reject Battle Invitation 


### 🙋🏻 Opponent :-

- ### To Reject Battle Invitation 
  - Event to emmit :- `join_battle`
    - Payload to pass :-
      - `status` -> `rejected`
      - `live_id`
      - `peer_id`

- ### To accept Battle Invitation 
  - Event to emmit :- `join_battle`
    - Payload to pass :-
      - `status` --> `accepted`
      - `live_id`
      - `peer_id`


### 🙋🏻 Viewer and Main Host :-

- Event to itsen :- `battle_activity `
- On this event you will get the data of acception or rejection of battle request and the opponent data if accepted