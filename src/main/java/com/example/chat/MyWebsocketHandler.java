package com.example.chat;

import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.util.*;

public class MyWebsocketHandler extends TextWebSocketHandler {
    private final Set<WebSocketSession> sessions = Collections.synchronizedSet(new HashSet<>());
//    private final Map<String,String> users = new HashMap<>();
    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        sessions.add(session);
        System.out.println(session.getId()+" is joined!");
    }

    @Override
    public void handleMessage(WebSocketSession session, WebSocketMessage<?> message) throws Exception {
        String msg = message.getPayload().toString();
//        System.out.println(msg);
        /*if(!users.containsKey(session.getId())){
            users.put(session.getId(),msg);
            return;
        }*/
        synchronized (sessions){
            for(WebSocketSession e : sessions){
                if(e.isOpen() && !e.getId().equals(session.getId())){
                    e.sendMessage(new TextMessage(msg));
                }
            }
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception {
        System.out.println(session.getId()+" is left!" + " "+ status);
        sessions.remove(session);
    }
}
