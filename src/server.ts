import * as dgram from "dgram";
import DNSHeader, { OpCode, ResponseCode, TDNSHeader } from "./dns/header";
import DNSQuestion, { DNSClass, DNSQuestionType, IDNSQuestion } from "./dns/question";

const defaultTestHeader: TDNSHeader = {
  id: 1234,
  qr: 1 << 15,
  opcode: OpCode.STANDARD_QUERY,
  aa: 0,
  tc: 0,
  rd: 0,
  ra: 0,
  z: 0,
  rcode: ResponseCode.NO_ERROR,
  qdcount: 0,
  ancount: 0,
  nscount: 0,
  arcount: 0,
};

const defaultTestQuestion: IDNSQuestion = {
  name: "github.com",
  type: DNSQuestionType.A,
  dnsClass: DNSClass.IN,
};

const udpSocket: dgram.Socket = dgram.createSocket("udp4");
udpSocket.bind(2053, "127.0.0.1");

udpSocket.on("message", (data: Buffer, remoteAddress: dgram.RemoteInfo) => {
  try {
    console.log(`[${Date.now()}] - Received data from ${remoteAddress.address}:${remoteAddress.port}`);

    const header = DNSHeader.encode({ ...defaultTestHeader, qdcount: defaultTestHeader.qdcount + 1 });
    const question = DNSQuestion.encode([defaultTestQuestion]);

    const response = Buffer.concat([header, question]);

    udpSocket.send(response, remoteAddress.port, remoteAddress.address);
  } catch (error) {
    console.log("Error occurred while sending data: ", error);
  }
});
