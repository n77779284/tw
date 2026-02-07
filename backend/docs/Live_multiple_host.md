# Multiple Host in one Live Reel boost

## 🌟 Request to be host (Viewer --> Host)

### 🙋🏻 Viewer (Who want to join) :-


  ## Request to join on a ongoing live 
  - Event to emmit :- `request_to_be_host`
    - Payload to pass :-
      - `socket_room_id`
      - `user_id`
      - `peer_id `

### 🙋🏻 Main Host :-

- litsen event `request_to_be_host`
  - On this event main host will recive the request of the viewer who want to join live as a host

### 🙋🏻🙋🏻🙋🏻 Other Viewers :-

- Nothing

***

## 🌟 Accept/Reject Joining Request (Host --> Viewer)


### 🙋🏻 Main Host :-

- ### To Accept the request
  - Event to emmit :- `accept_request_for_new_host`
    - Payload to pass :-
      - `socket_room_id` 
      - `user_id`
      - `peer_id`
      - `new_host_peer_id`

- ### To Reject the request
  - No need to hit backend just remove the request popup from Main Host's UI


### 🙋🏻🙋🏻🙋🏻 Viewer(Who requested to join) and Other Viewers :-

- Event to itsen :- `activity_on_live`
- If the Rejected then nothing will be notified to anyone