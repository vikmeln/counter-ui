import { useEffect, useState } from "react";
import { ethers } from "ethers";

import Counter from "./contracts/Counter.json";
import { CONTRACT_ADDRESS } from "./config";

declare global {
  interface Window {
    ethereum?: any;
  }
}

function App() {
  const [account, setAccount] = useState("");
  const [contract, setContract] = useState<ethers.Contract | null>(null);
  const [number, setNumber] = useState(0);

  async function connectWallet() {
    if (!window.ethereum) {
      alert("MetaMask не установлен!");
      return;
    }

    const provider = new ethers.BrowserProvider(window.ethereum);

    await provider.send("eth_requestAccounts", []);

    const signer = await provider.getSigner();
    const address = await signer.getAddress();

    setAccount(address);

    const counter = new ethers.Contract(CONTRACT_ADDRESS, Counter.abi, signer);

    setContract(counter);
  }

  async function loadNumber() {
    if (!window.ethereum) return;

    const provider = new ethers.BrowserProvider(window.ethereum);

    const result = await provider.call({
      to: CONTRACT_ADDRESS,
      data: "0x8381f58a",
    });

    const value = ethers.toBigInt(result);

    setNumber(Number(value));
  }

  async function increment() {
    if (!contract) {
      alert("Сначала подключите MetaMask");
      return;
    }

    try {
      const tx = await contract.increment();
      await tx.wait();

      await loadNumber();
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    if (contract) {
      loadNumber();
    }
  }, [contract]);

  return (
    <div style={{ padding: "30px" }}>
      <h1>Counter DApp</h1>

      <button onClick={connectWallet}>Connect Wallet</button>

      <hr />

      <h3>Wallet</h3>
      <p>{account}</p>

      <hr />

      <h3>Current value</h3>
      <h2>{number}</h2>

      <button onClick={increment}>Increment</button>

      <button style={{ marginLeft: "10px" }} onClick={loadNumber}>
        Refresh
      </button>
    </div>
  );
}

export default App;
