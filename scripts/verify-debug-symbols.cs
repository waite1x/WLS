using System;
using System.IO;
using System.Linq;
using System.Reflection.Metadata;
using System.Reflection.PortableExecutable;
using System.Security.Cryptography;

var file = args[0];
var source = args[1];
using var pe = new PEReader(File.OpenRead(file));
var codeView = pe.ReadCodeViewDebugDirectoryData(pe.ReadDebugDirectory().Single(x => x.Type == DebugDirectoryEntryType.CodeView));
using var provider = MetadataReaderProvider.FromPortablePdbStream(File.OpenRead(Path.ChangeExtension(file, ".pdb")));
var reader = provider.GetMetadataReader();
var id = new BlobContentId(reader.DebugMetadataHeader!.Id);
if (id.Guid != codeView.Guid) throw new Exception("PDB does not match loaded DLL");
var document = reader.Documents.Select(reader.GetDocument).Single(x => reader.GetString(x.Name).EndsWith("/OrdersController.cs") || reader.GetString(x.Name).EndsWith("\\OrdersController.cs"));
var actual = SHA256.HashData(File.ReadAllBytes(source));
if (!actual.SequenceEqual(reader.GetBlobBytes(document.Hash))) throw new Exception("Source checksum mismatch");
var metadata = pe.GetMetadataReader();
foreach (var name in new[] {"Get", "Create", "Approve"})
{
    var methods = metadata.MethodDefinitions.Where(h => metadata.GetString(metadata.GetMethodDefinition(h).Name) == name);
    if (!methods.Any(h => reader.GetMethodDebugInformation(h).GetSequencePoints().Any(p => !p.IsHidden)))
        throw new Exception("No source sequence points: " + name);
}
Console.WriteLine("PASS: matching DLL/Portable PDB, OrdersController source checksum and Get/Create/Approve sequence points");
