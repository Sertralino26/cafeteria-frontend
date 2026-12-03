import React, { useState } from 'react';
import ChatPanel from './ChatPanel';

export default function StaffChatBubble() {
  const [chatAbierto, setChatAbierto] = useState(false);

  return (
    <>
      <button
        onClick={() => setChatAbierto((prev) => !prev)}
        style={{ position: 'fixed', right: '20px', bottom: '20px', zIndex: 1000, backgroundColor: '#c8102e', color: 'white', border: 'none', width: '56px', height: '56px', borderRadius: '50%', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.25)' }}
      >
        Chat
      </button>
      {chatAbierto && (
        <div style={{ position: 'fixed', right: '20px', bottom: '90px', width: 'min(360px, calc(100vw - 40px))', height: 'min(650px, calc(100vh - 110px))', backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px', zIndex: 1001, display: 'flex', flexDirection: 'column', justifyContent: 'center', boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}>
          <div style={{ minHeight: 0, overflowY: 'auto' }}>
            <ChatPanel />
          </div>
        </div>
      )}
    </>
  );
}