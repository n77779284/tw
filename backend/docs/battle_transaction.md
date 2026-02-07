# Transaction on Battle in Reel boost

## 🌟 Send gift

### 🙋🏻 Sender (Viewer) :-

- API Endpoint :- 
  - `/transaction/send-gift` - post method (same as everywhere in transaction using)
  - Body :- 
    - `reciever_id`
    - `gift_id`
    - `live_id` -> live id of battle
    - `transaction_ref` -> `battle`
    - `quantity` 
    - `room_id` -> Room id of live on which battle is going on 

### 🙋🏻 Others (Viewer and Hosts) :- 

- Even to listen 
  - `battle_gift_recived`

## 🌟 Verdict
### 🙋🏻 Sender (Viewer) :-
- event_name :- 
  - ``stop_battle``
- Data :- 
  - ``socket_room_id``
  - ``live_id``

### 🙋🏻 Others (Viewer and Hosts) :- 
- event name :-
  - ``stop_battle``