// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";

/**
 * @title VerificationLogger
 * @dev Logs product verification scans and suspicious activity
 * Free-to-use contract (no payment required)
 */
contract VerificationLogger is UUPSUpgradeable, OwnableUpgradeable {
    // Verification event structure
    struct VerificationEvent {
        bytes32 qrID;
        bytes32 batchID;
        address scannerAddress; // Can be zero address for anonymous scans
        bool isAuthentic;
        uint256 timestamp;
        string metadata; // Additional metadata as JSON string
    }

    // Suspicious scan structure
    struct SuspiciousScan {
        bytes32 qrID;
        bytes32 batchID;
        uint256 scanCount;
        uint256 firstScanTime;
        uint256 lastScanTime;
        string reason; // Reason for flagging as suspicious
    }

    // Mapping from qrID to verification events
    mapping(bytes32 => VerificationEvent[]) public verificationEvents;

    // Mapping from qrID to suspicious scan info
    mapping(bytes32 => SuspiciousScan) public suspiciousScans;

    // Mapping to track scan counts per QR code
    mapping(bytes32 => uint256) public scanCounts;

    // Events
    event VerificationLogged(
        bytes32 indexed qrID,
        bytes32 indexed batchID,
        address scannerAddress,
        bool isAuthentic,
        uint256 timestamp
    );

    event SuspiciousScanFlagged(
        bytes32 indexed qrID,
        bytes32 indexed batchID,
        uint256 scanCount,
        string reason,
        uint256 timestamp
    );

    // Thresholds for suspicious activity
    uint256 public constant MAX_SCANS_PER_HOUR = 100;
    uint256 public constant MAX_SCANS_PER_DAY = 1000;

    // Custom errors
    error InvalidQRID();

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    function initialize() public initializer {
        __UUPSUpgradeable_init();
        __Ownable_init(msg.sender);
    }

    /**
     * @dev Log a verification event
     * @param qrID QR code identifier
     * @param batchID Batch identifier
     * @param isAuthentic Whether the product is authentic
     * @param metadata Additional metadata (JSON string)
     */
    function logVerification(
        bytes32 qrID,
        bytes32 batchID,
        bool isAuthentic,
        string memory metadata
    ) public {
        if (qrID == bytes32(0)) {
            revert InvalidQRID();
        }

        VerificationEvent memory event_ = VerificationEvent({
            qrID: qrID,
            batchID: batchID,
            scannerAddress: msg.sender,
            isAuthentic: isAuthentic,
            timestamp: block.timestamp,
            metadata: metadata
        });

        verificationEvents[qrID].push(event_);
        scanCounts[qrID]++;

        emit VerificationLogged(
            qrID,
            batchID,
            msg.sender,
            isAuthentic,
            block.timestamp
        );

        // Check for suspicious activity
        _checkSuspiciousActivity(qrID, batchID);
    }

    /**
     * @dev Get all verification events for a QR code
     * @param qrID QR code identifier
     * @return Array of VerificationEvent structs
     */
    function getVerificationEvents(
        bytes32 qrID
    ) public view returns (VerificationEvent[] memory) {
        return verificationEvents[qrID];
    }

    /**
     * @dev Get verification event count for a QR code
     * @param qrID QR code identifier
     * @return uint256 count
     */
    function getVerificationCount(bytes32 qrID) public view returns (uint256) {
        return verificationEvents[qrID].length;
    }

    /**
     * @dev Check if a QR code has been flagged as suspicious
     * @param qrID QR code identifier
     * @return bool
     */
    function isSuspicious(bytes32 qrID) public view returns (bool) {
        return suspiciousScans[qrID].scanCount > 0;
    }

    /**
     * @dev Get suspicious scan details
     * @param qrID QR code identifier
     * @return SuspiciousScan struct
     */
    function getSuspiciousScan(
        bytes32 qrID
    ) public view returns (SuspiciousScan memory) {
        return suspiciousScans[qrID];
    }

    /**
     * @dev Manually flag a QR code as suspicious (owner only)
     * @param qrID QR code identifier
     * @param batchID Batch identifier
     * @param reason Reason for flagging
     */
    function flagSuspiciousScan(
        bytes32 qrID,
        bytes32 batchID,
        string memory reason
    ) public onlyOwner {
        SuspiciousScan memory suspicious = SuspiciousScan({
            qrID: qrID,
            batchID: batchID,
            scanCount: scanCounts[qrID],
            firstScanTime: verificationEvents[qrID].length > 0
                ? verificationEvents[qrID][0].timestamp
                : block.timestamp,
            lastScanTime: block.timestamp,
            reason: reason
        });

        suspiciousScans[qrID] = suspicious;

        emit SuspiciousScanFlagged(
            qrID,
            batchID,
            suspicious.scanCount,
            reason,
            block.timestamp
        );
    }

    /**
     * @dev Internal function to check for suspicious activity
     * @param qrID QR code identifier
     * @param batchID Batch identifier
     */
    function _checkSuspiciousActivity(
        bytes32 qrID,
        bytes32 batchID
    ) internal {
        VerificationEvent[] memory events = verificationEvents[qrID];
        uint256 eventCount = events.length;

        // Check if scan count exceeds thresholds
        if (eventCount > MAX_SCANS_PER_DAY) {
            if (suspiciousScans[qrID].scanCount == 0) {
                suspiciousScans[qrID] = SuspiciousScan({
                    qrID: qrID,
                    batchID: batchID,
                    scanCount: eventCount,
                    firstScanTime: events[0].timestamp,
                    lastScanTime: block.timestamp,
                    reason: "Exceeded daily scan threshold"
                });

                emit SuspiciousScanFlagged(
                    qrID,
                    batchID,
                    eventCount,
                    "Exceeded daily scan threshold",
                    block.timestamp
                );
            }
        }

        // Check recent scans (last hour)
        uint256 recentScans = 0;
        uint256 oneHourAgo = block.timestamp - 3600;

        for (uint256 i = eventCount; i > 0; i--) {
            if (events[i - 1].timestamp >= oneHourAgo) {
                recentScans++;
            } else {
                break;
            }
        }

        if (recentScans > MAX_SCANS_PER_HOUR) {
            if (suspiciousScans[qrID].scanCount == 0) {
                suspiciousScans[qrID] = SuspiciousScan({
                    qrID: qrID,
                    batchID: batchID,
                    scanCount: eventCount,
                    firstScanTime: events[0].timestamp,
                    lastScanTime: block.timestamp,
                    reason: "Exceeded hourly scan threshold"
                });

                emit SuspiciousScanFlagged(
                    qrID,
                    batchID,
                    eventCount,
                    "Exceeded hourly scan threshold",
                    block.timestamp
                );
            }
        }
    }

    function _authorizeUpgrade(address newImplementation) internal override onlyOwner {}
}

