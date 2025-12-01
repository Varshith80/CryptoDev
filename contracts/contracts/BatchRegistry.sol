// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/utils/PausableUpgradeable.sol";

/**
 * @title BatchRegistry
 * @dev Stores batch information with hash verification
 * UUPS upgradeable contract for Polygon testnet
 */
contract BatchRegistry is UUPSUpgradeable, OwnableUpgradeable, PausableUpgradeable {
    // Batch structure
    struct Batch {
        bytes32 batchID;
        bytes32 productID;
        address manufacturerAddress;
        bytes32 batchHash; // Hash of batch metadata
        string metadataCID; // IPFS CID
        uint256 mfgDate;
        uint256 expiryDate;
        uint256 createdAt;
        bool isActive;
    }

    // Mapping from batchID to Batch
    mapping(bytes32 => Batch) public batches;

    // Mapping from productID to batchIDs
    mapping(bytes32 => bytes32[]) public productBatches;

    // Mapping from manufacturer to batchIDs
    mapping(address => bytes32[]) public manufacturerBatches;

    // Events
    event BatchRegistered(
        bytes32 indexed batchID,
        bytes32 indexed productID,
        address indexed manufacturerAddress,
        bytes32 batchHash,
        string metadataCID,
        uint256 timestamp
    );

    event BatchVerified(
        bytes32 indexed batchID,
        bytes32 batchHash,
        bool isValid,
        uint256 timestamp
    );

    // Custom errors
    error BatchAlreadyExists(bytes32 batchID);
    error BatchNotFound(bytes32 batchID);
    error InvalidBatchHash();
    error UnauthorizedManufacturer();

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    function initialize() public initializer {
        __UUPSUpgradeable_init();
        __Ownable_init(msg.sender);
        __Pausable_init();
    }

    /**
     * @dev Register a new batch
     * @param batchID Unique batch identifier
     * @param productID Product identifier
     * @param batchHash Hash of batch metadata for verification
     * @param metadataCID IPFS CID containing batch metadata
     * @param mfgDate Manufacturing date (Unix timestamp)
     * @param expiryDate Expiry date (Unix timestamp)
     */
    function registerBatch(
        bytes32 batchID,
        bytes32 productID,
        bytes32 batchHash,
        string memory metadataCID,
        uint256 mfgDate,
        uint256 expiryDate
    ) public whenNotPaused {
        if (batches[batchID].createdAt != 0) {
            revert BatchAlreadyExists(batchID);
        }

        if (batchHash == bytes32(0)) {
            revert InvalidBatchHash();
        }

        Batch memory newBatch = Batch({
            batchID: batchID,
            productID: productID,
            manufacturerAddress: msg.sender,
            batchHash: batchHash,
            metadataCID: metadataCID,
            mfgDate: mfgDate,
            expiryDate: expiryDate,
            createdAt: block.timestamp,
            isActive: true
        });

        batches[batchID] = newBatch;
        productBatches[productID].push(batchID);
        manufacturerBatches[msg.sender].push(batchID);

        emit BatchRegistered(
            batchID,
            productID,
            msg.sender,
            batchHash,
            metadataCID,
            block.timestamp
        );
    }

    /**
     * @dev Get batch details
     * @param batchID Batch identifier
     * @return Batch struct
     */
    function getBatchDetails(bytes32 batchID) public view returns (Batch memory) {
        if (batches[batchID].createdAt == 0) {
            revert BatchNotFound(batchID);
        }
        return batches[batchID];
    }

    /**
     * @dev Verify batch hash
     * @param batchID Batch identifier
     * @param providedHash Hash to verify against stored hash
     * @return bool indicating if hash matches
     */
    function verifyBatchHash(
        bytes32 batchID,
        bytes32 providedHash
    ) public view returns (bool) {
        if (batches[batchID].createdAt == 0) {
            revert BatchNotFound(batchID);
        }

        bool isValid = batches[batchID].batchHash == providedHash;

        emit BatchVerified(batchID, providedHash, isValid, block.timestamp);

        return isValid;
    }

    /**
     * @dev Check if batch exists and is active
     * @param batchID Batch identifier
     * @return bool
     */
    function isBatchActive(bytes32 batchID) public view returns (bool) {
        return batches[batchID].createdAt != 0 && batches[batchID].isActive;
    }

    /**
     * @dev Get all batches for a product
     * @param productID Product identifier
     * @return Array of batch IDs
     */
    function getProductBatches(bytes32 productID) public view returns (bytes32[] memory) {
        return productBatches[productID];
    }

    /**
     * @dev Get all batches for a manufacturer
     * @param manufacturer Manufacturer address
     * @return Array of batch IDs
     */
    function getManufacturerBatches(address manufacturer) public view returns (bytes32[] memory) {
        return manufacturerBatches[manufacturer];
    }

    /**
     * @dev Deactivate a batch (e.g., for recalls)
     * @param batchID Batch identifier
     */
    function deactivateBatch(bytes32 batchID) public whenNotPaused {
        if (batches[batchID].createdAt == 0) {
            revert BatchNotFound(batchID);
        }

        if (batches[batchID].manufacturerAddress != msg.sender) {
            revert UnauthorizedManufacturer();
        }

        batches[batchID].isActive = false;
    }

    function _authorizeUpgrade(address newImplementation) internal override onlyOwner {}

    function pause() public onlyOwner {
        _pause();
    }

    function unpause() public onlyOwner {
        _unpause();
    }
}

