import React, { useState } from "react";
import { ethers } from "ethers";
import "./App.css";

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [ipfsHash, setIpfsHash] = useState("");
  const [storedHash, setStoredHash] = useState("");

  
  const contractAddress = "0x72eF0d8c59F66FBCD10270a6ff327c36083C2f70";
  const contractABI = [
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_ipfshash",
				"type": "string"
			}
		],
		"name": "setIPFSHash",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "getIPFSHash",
		"outputs": [
			{
				"internalType": "string",
				"name": "",
				"type": "string"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
];

  const changeHandler = (event) => {
    setSelectedFile(event.target.files[0]);
  };

const handleSubmission = async () => {
  try {
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append("file", selectedFile);

    const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.REACT_APP_PINATA_JWT}`,
      },
      body: formData,
    });

    const data = await res.json();
    setIpfsHash(data.IpfsHash);
    await storeHashOnBlockchain(data.IpfsHash);

  } catch (err) {
    console.error("File upload failed:", err);
  }
};


const storeHashOnBlockchain = async (hash) => {
  try {
    

    await window.ethereum.request({ method: "eth_requestAccounts" });

    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();

    const contract = new ethers.Contract(
      contractAddress,
      contractABI,
      signer
    );

    const tx = await contract.setIPFSHash(hash);
    await tx.wait();

    console.log("IPFS hash stored on blockchain:", hash);
  } catch (error) {
    console.error("Failed to store IPFS hash on blockchain:", error);
  }
};



const retrieveHashFromBlockchain = async () => {
  try {
    // Public RPC (you can change network if needed)
    const provider = new ethers.providers.JsonRpcProvider(
      "https://sepolia.infura.io/v3/YOUR_INFURA_KEY"
    );

    const contract = new ethers.Contract(
      contractAddress,
      contractABI,
      provider
    );

    const retrievedHash = await contract.getIPFSHash();
    setStoredHash(retrievedHash);

    console.log("Retrieved IPFS hash from blockchain:", retrievedHash);
  } catch (error) {
    console.error("Failed to retrieve IPFS hash from blockchain:", error);
  }
};



  return (
    <div className="app-container">
      <div className="upload-section">
        <label className="form-label">Choose File</label>
        <input type="file" onChange={changeHandler} className="file-input" />
        <button onClick={handleSubmission} className="submit-button">
          Submit
        </button>
      </div>

      {ipfsHash && (
        <div className="result-section">
          <p>
            <strong>IPFS Hash:</strong> {ipfsHash}
          </p>
        </div>
      )}

      <div className="retrieve-section">
        <button onClick={retrieveHashFromBlockchain} className="retrieve-button">
          Retrieve Stored Hash
        </button>
        {storedHash && (
          <p>
            <strong>Stored IPFS Hash:</strong> {storedHash}
          </p>
        )}
      </div>
    </div>
  );
}

export default App;


//https://gateway.pinata.cloud/ipfs/


