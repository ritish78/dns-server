import * as dgram from "dgram";
import DNSHeader, { OpCode, ResponseCode, TDNSHeader } from "./dns/header";
import DNSQuestion, { DNSClass, DNSQuestionType, IDNSQuestion } from "./dns/question";
import DNSAnswer, { IDNSAnswer } from "./dns/answer";

const defaultTestHeader: TDNSHeader = {
  id: 1234,
  qr: 1,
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

const defaultTestAnswer: IDNSAnswer = {
  name: "github.com",
  className: DNSClass.IN,
  type: DNSQuestionType.A,
  ttl: 60,
  data: "\x08\x08\x08\x08",
};

const udpSocket: dgram.Socket = dgram.createSocket("udp4");
udpSocket.bind(2053, "127.0.0.1");

udpSocket.on("message", (data: Buffer, remoteAddress: dgram.RemoteInfo) => {
  try {
    console.log(`[${Date.now()}] - Received data from ${remoteAddress.address}:${remoteAddress.port}`);

    const parsedHeader = DNSHeader.decode(data);

    const header = DNSHeader.encode({
      id: parsedHeader.id,
      qr: 1,
      opcode: parsedHeader.opcode,
      aa: parsedHeader.aa,
      tc: parsedHeader.tc,
      rd: parsedHeader.rd,
      ra: parsedHeader.ra,
      z: parsedHeader.z,
      rcode: parsedHeader.opcode !== 0 ? ResponseCode.NOT_IMPLEMENTED : ResponseCode.NO_ERROR,
      qdcount: defaultTestHeader.qdcount + 1,
      ancount: defaultTestHeader.ancount + 1,
      nscount: parsedHeader.nscount,
      arcount: parsedHeader.arcount,
    });

    const question = DNSQuestion.encode([defaultTestQuestion]);
    const answer = DNSAnswer.encode([defaultTestAnswer]);

    const response = Buffer.concat([header, question, answer]);

    udpSocket.send(response, remoteAddress.port, remoteAddress.address);
  } catch (error) {
    console.log("Error occurred while sending data: ", error);
  }
});
